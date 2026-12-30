-- ==============================================================================
-- STUDENT MODULE — DCN DEPARTMENT MANAGEMENT SYSTEM
-- Additive Migration: 015_dcn_excel_columns.sql
-- Purpose: Align `dcn_students` 1:1 with all 62 authoritative columns from
--          `DCN_Student_Records_Complete.xlsx` (`Student Master Register`),
--          add field-level verification tracking (original vs confirmed value),
--          staged import history + photo mapping audit, and sensitive reveal logs.
--
-- SAFETY NOTICE:
--   • Actual migration inventory verified on disk: 001–014 exist; 015 is next.
--   • Migrations 001–014 remain UNTOUCHED.
--   • Depends on: 014_dcn_department_system.sql (`dcn_students`, `dcn_class_groups`).
--   • DO NOT execute automatically without explicit approval.
--   • Rollback statements listed at bottom.
--   • Real photos must live in non-public private storage (NOT frontend/public/).
--   • Aadhaar & banking columns store AES-256-GCM ciphertexts (`enc:v1:...`), NEVER plaintext!
-- ==============================================================================

-- 1. Extend central `dcn_students` table additively for all 62 Excel columns
-- Note: Roll Number is NOT forced UNIQUE because raw paper records may carry
-- duplicate roll numbers awaiting official verification; internal `id` is PK!
ALTER TABLE `dcn_students`
  ADD COLUMN `source_serial_no` INT UNSIGNED NULL AFTER `id`,
  ADD COLUMN `entry_category_label` VARCHAR(60) NULL AFTER `admission_type`,
  ADD COLUMN `form_type` VARCHAR(80) NULL AFTER `entry_category_label`,
  ADD COLUMN `course` VARCHAR(40) NULL DEFAULT 'Diploma' AFTER `form_type`,
  ADD COLUMN `branch` VARCHAR(80) NULL DEFAULT 'DCN' AFTER `course`,
  ADD COLUMN `period_of_study` VARCHAR(40) NULL AFTER `branch`,
  ADD COLUMN `date_of_birth_raw` VARCHAR(80) NULL COMMENT 'Preserves exact raw text when ambiguous' AFTER `date_of_birth`,
  ADD COLUMN `religion` VARCHAR(40) NULL AFTER `blood_group`,
  ADD COLUMN `differently_abled` VARCHAR(40) NULL AFTER `community_category`,
  ADD COLUMN `aadhaar_number` TEXT NULL COMMENT 'SENSITIVE — AES-256-GCM ciphertext at rest (enc:v1:...)' AFTER `differently_abled`,
  ADD COLUMN `aadhaar_masked` VARCHAR(60) NULL COMMENT 'Non-reversible masked display hint e.g. XXXX XXXX 1843' AFTER `aadhaar_number`,
  ADD COLUMN `emis_id` VARCHAR(40) NULL AFTER `aadhaar_masked`,
  ADD COLUMN `umis_id` VARCHAR(40) NULL AFTER `emis_id`,
  ADD COLUMN `bank_account_number` TEXT NULL COMMENT 'SENSITIVE — AES-256-GCM ciphertext at rest (enc:v1:...)' AFTER `umis_id`,
  ADD COLUMN `bank_account_masked` VARCHAR(60) NULL COMMENT 'Non-reversible masked display hint' AFTER `bank_account_number`,
  ADD COLUMN `bank_branch_ifsc` TEXT NULL COMMENT 'SENSITIVE — AES-256-GCM ciphertext at rest (enc:v1:...)' AFTER `bank_account_masked`,
  ADD COLUMN `bank_ifsc_masked` VARCHAR(80) NULL COMMENT 'Non-reversible masked display hint' AFTER `bank_branch_ifsc`,
  ADD COLUMN `pii_encryption_alg` VARCHAR(40) NOT NULL DEFAULT 'AES-256-GCM' AFTER `bank_ifsc_masked`,
  ADD COLUMN `pii_key_version` SMALLINT UNSIGNED NOT NULL DEFAULT 1 AFTER `pii_encryption_alg`,
  ADD COLUMN `mother_tongue` VARCHAR(60) NULL AFTER `bank_branch_ifsc`,
  ADD COLUMN `nationality` VARCHAR(40) NULL AFTER `mother_tongue`,
  ADD COLUMN `day_scholar_hostel` VARCHAR(40) NULL AFTER `nationality`,
  ADD COLUMN `father_mobile` VARCHAR(60) NULL AFTER `parent_phone`,
  ADD COLUMN `mother_name` VARCHAR(150) NULL AFTER `father_mobile`,
  ADD COLUMN `mother_mobile` VARCHAR(60) NULL AFTER `mother_name`,
  ADD COLUMN `other_phone` VARCHAR(120) NULL AFTER `mother_mobile`,
  ADD COLUMN `occupation_and_income` VARCHAR(255) NULL COMMENT 'SENSITIVE' AFTER `parent_occupation`,
  ADD COLUMN `residential_pin` VARCHAR(40) NULL COMMENT 'SENSITIVE' AFTER `current_address`,
  ADD COLUMN `change_of_address` TEXT NULL COMMENT 'SENSITIVE' AFTER `residential_pin`,
  ADD COLUMN `change_pin` VARCHAR(40) NULL COMMENT 'SENSITIVE' AFTER `change_of_address`,
  ADD COLUMN `permanent_pin` VARCHAR(40) NULL COMMENT 'SENSITIVE' AFTER `permanent_address`,
  ADD COLUMN `address_at_leaving` TEXT NULL COMMENT 'SENSITIVE' AFTER `permanent_pin`,
  ADD COLUMN `student_photo_path` VARCHAR(500) NULL COMMENT 'Private non-public storage path' AFTER `photo_url`,
  ADD COLUMN `father_photo_path` VARCHAR(500) NULL COMMENT 'SENSITIVE — private non-public path' AFTER `student_photo_path`,
  ADD COLUMN `mother_photo_path` VARCHAR(500) NULL COMMENT 'SENSITIVE — private non-public path' AFTER `father_photo_path`,
  ADD COLUMN `sslc_json` JSON NULL COMMENT '{period,school,marks,percent,regNo,remarks}' AFTER `previous_education_json`,
  ADD COLUMN `iti_json` JSON NULL COMMENT '{period,school,marks,percent,regNo,remarks}' AFTER `sslc_json`,
  ADD COLUMN `hsc_json` JSON NULL COMMENT '{period,school,marks,percent,regNo,remarks}' AFTER `iti_json`,
  ADD COLUMN `special_achievements` TEXT NULL AFTER `hsc_json`,
  ADD COLUMN `source_files_json` JSON NULL AFTER `special_achievements`,
  ADD COLUMN `verification_status` ENUM('VERIFIED', 'REVIEW_NEEDED') NOT NULL DEFAULT 'VERIFIED' AFTER `source_files_json`,
  ADD COLUMN `verification_notes` TEXT NULL AFTER `verification_status`,
  ADD COLUMN `original_values_json` JSON NULL COMMENT 'Immutable snapshot of imported raw values' AFTER `verification_notes`,
  ADD COLUMN `verified_by` VARCHAR(150) NULL AFTER `original_values_json`,
  ADD COLUMN `verified_at` TIMESTAMP NULL AFTER `verified_by`,
  ADD INDEX `idx_dcn_stu_roll` (`roll_number`),
  ADD INDEX `idx_dcn_stu_verif` (`verification_status`, `deleted_at`);

-- 2. Field-Level Verification History (Preserves Original vs Confirmed Values)
CREATE TABLE IF NOT EXISTS `dcn_student_field_verifications` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `field_name` VARCHAR(80) NOT NULL,
  `excel_column` VARCHAR(100) NOT NULL,
  `original_value` TEXT NULL,
  `confirmed_value` TEXT NULL,
  `verification_status` ENUM('REVIEW_NEEDED', 'CONFIRMED', 'REJECTED') NOT NULL DEFAULT 'REVIEW_NEEDED',
  `verification_notes` TEXT NULL,
  `verified_by_user_id` BIGINT UNSIGNED NULL,
  `verified_by_name` VARCHAR(150) NULL,
  `verified_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_sfv_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE CASCADE,
  INDEX `idx_dcn_sfv_lookup` (`student_id`, `verification_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Traceable Import History & Anchor-Based Photo Mapping Verification
CREATE TABLE IF NOT EXISTS `dcn_import_batches` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_code` VARCHAR(60) NOT NULL UNIQUE,
  `source_workbook` VARCHAR(255) NOT NULL,
  `target_class_group_id` BIGINT UNSIGNED NOT NULL,
  `total_rows` INT UNSIGNED NOT NULL DEFAULT 0,
  `new_records` INT UNSIGNED NOT NULL DEFAULT 0,
  `existing_matches` INT UNSIGNED NOT NULL DEFAULT 0,
  `potential_duplicates` INT UNSIGNED NOT NULL DEFAULT 0,
  `review_needed_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `photos_mapped` INT UNSIGNED NOT NULL DEFAULT 0,
  `photos_missing` INT UNSIGNED NOT NULL DEFAULT 0,
  `photos_ambiguous` INT UNSIGNED NOT NULL DEFAULT 0,
  `status` ENUM('STAGED_PREVIEW', 'COMMITTED', 'CANCELLED') NOT NULL DEFAULT 'STAGED_PREVIEW',
  `committed_by` VARCHAR(150) NULL,
  `committed_at` TIMESTAMP NULL,
  `report_json` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_ib_cg` FOREIGN KEY (`target_class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_import_photo_audit` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `import_batch_id` BIGINT UNSIGNED NOT NULL,
  `student_id` BIGINT UNSIGNED NULL,
  `excel_row` INT UNSIGNED NOT NULL,
  `roll_no` VARCHAR(80) NULL,
  `student_name` VARCHAR(150) NOT NULL,
  `photo_role` ENUM('student', 'father', 'mother') NOT NULL,
  `excel_anchor` VARCHAR(40) NULL,
  `source_image_ref` VARCHAR(255) NULL,
  `private_storage_path` VARCHAR(500) NULL,
  `mapping_status` ENUM('MAPPED', 'MISSING', 'AMBIGUOUS') NOT NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_ipa_batch` FOREIGN KEY (`import_batch_id`) REFERENCES `dcn_import_batches`(`id`) ON DELETE CASCADE,
  INDEX `idx_dcn_ipa_status` (`import_batch_id`, `mapping_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Separate Immutable Audit Log for Sensitive PII Reveals & Parent Photo Views
CREATE TABLE IF NOT EXISTS `dcn_sensitive_access_logs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `actor_user_id` BIGINT UNSIGNED NULL,
  `actor_name` VARCHAR(150) NOT NULL,
  `actor_role` VARCHAR(30) NOT NULL,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `field_or_asset` VARCHAR(100) NOT NULL COMMENT 'e.g. aadhaarNumber, bankAccountNumber, fatherPhotoRef',
  `access_reason` VARCHAR(255) NULL,
  `access_type` ENUM('REVEAL_FIELD', 'VIEW_PRIVATE_PHOTO', 'EXPORT_SENSITIVE_CSV') NOT NULL,
  `ip_address` VARCHAR(64) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_dcn_sal_student` (`student_id`, `created_at`),
  INDEX `idx_dcn_sal_actor` (`actor_user_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- ROLLBACK (DO NOT EXECUTE UNLESS EXPLICITLY APPROVED):
-- DROP TABLE IF EXISTS dcn_sensitive_access_logs, dcn_import_photo_audit,
--   dcn_import_batches, dcn_student_field_verifications;
-- (Then drop the added columns on dcn_students if reverting.)
-- ==============================================================================
