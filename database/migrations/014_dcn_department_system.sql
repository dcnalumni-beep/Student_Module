-- ==============================================================================
-- STUDENT MODULE — DCN DEPARTMENT MANAGEMENT SYSTEM
-- Additive Migration: 014_dcn_department_system.sql
-- Institution: PSG Polytechnic College, Coimbatore
-- Department: Computer Networking (DCN) — Years 1, 2 & 3 Only
--
-- SAFETY NOTICE:
--   • Existing migrations 001–013 remain UNTOUCHED.
--   • DO NOT execute automatically without explicit approval.
--   • All new tables use the `dcn_` prefix to avoid colliding with legacy tables.
--   • Dependencies: Requires `users` (001_create_identity_tables.sql) and
--     `roles` (001_create_identity_tables.sql) tables if FK linkage is enabled.
--   • Rollback: Drop tables in reverse dependency order listed at bottom of file.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 0. Additive Role Entries (Does NOT overwrite existing roles/permissions seed)
-- ------------------------------------------------------------------------------
INSERT INTO `roles` (`code`, `name`, `description`) VALUES
('ADMIN', 'Department Administrator', 'Manages DCN departmental records, user accounts, timetables, placements, courses, and audit logs (excludes confidential ward notes)'),
('TUTOR', 'Class Tutor', 'Faculty member assigned to one or more DCN class groups; restricted strictly to assigned student records, meetings, and projects')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`);

-- ------------------------------------------------------------------------------
-- 1. Configurable Departmental Policies & Settings
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_settings` (
  `setting_key` VARCHAR(100) PRIMARY KEY,
  `setting_value` JSON NOT NULL,
  `is_confirmed_policy` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 = Recommended default awaiting confirmation',
  `description` VARCHAR(255) NULL,
  `updated_by` BIGINT UNSIGNED NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. Class Groups (Years 1, 2, 3 — Supports 1 or Multiple Sections)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_class_groups` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'e.g. DCN-1A, DCN-2A, DCN-3A',
  `name` VARCHAR(100) NOT NULL,
  `year_of_study` TINYINT UNSIGNED NOT NULL COMMENT '1, 2, or 3 only',
  `section_label` VARCHAR(20) NOT NULL DEFAULT 'A',
  `academic_batch` VARCHAR(20) NOT NULL COMMENT 'e.g. 2026-2029',
  `projects_enabled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Configurable per year/batch',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `chk_dcn_year` CHECK (`year_of_study` IN (1, 2, 3)),
  INDEX `idx_dcn_cg_year` (`year_of_study`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. DCN Faculty (Excludes lab hardware/software/timetable configuration)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_faculty` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NULL UNIQUE,
  `employee_code` VARCHAR(40) NOT NULL UNIQUE,
  `full_name` VARCHAR(150) NOT NULL,
  `gender` ENUM('MALE', 'FEMALE', 'OTHER') NULL,
  `designation` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NULL UNIQUE,
  `phone` VARCHAR(30) NULL,
  `qualification` VARCHAR(150) NULL,
  `experience_years` DECIMAL(4,1) NULL,
  `specializations` JSON NULL,
  `responsibilities` JSON NULL,
  `certifications` JSON NULL,
  `publications_summary` TEXT NULL,
  `photo_url` VARCHAR(500) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `is_demo_data` TINYINT(1) NOT NULL DEFAULT 0,
  `deleted_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_dcn_fac_active` (`is_active`, `deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. Non-Teaching Staff (For Non-Teaching Staff Timetable)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_non_teaching_staff` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `employee_code` VARCHAR(40) NOT NULL UNIQUE,
  `full_name` VARCHAR(150) NOT NULL,
  `role_title` VARCHAR(120) NOT NULL,
  `assigned_area` VARCHAR(120) NULL,
  `phone` VARCHAR(30) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. Internal Tutor-to-Class Assignments (No separate sidebar module)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_tutor_assignments` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `faculty_id` BIGINT UNSIGNED NOT NULL,
  `class_group_id` BIGINT UNSIGNED NOT NULL,
  `assignment_role` ENUM('PRIMARY', 'CO_TUTOR') NOT NULL DEFAULT 'PRIMARY',
  `effective_from` DATE NOT NULL,
  `effective_to` DATE NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `assigned_by_user_id` BIGINT UNSIGNED NULL,
  `change_reason` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_ta_faculty` FOREIGN KEY (`faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_dcn_ta_class` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE RESTRICT,
  INDEX `idx_dcn_ta_lookup` (`faculty_id`, `is_active`),
  INDEX `idx_dcn_ta_class` (`class_group_id`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. Central Student Database (Single Source of Truth)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_students` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NULL UNIQUE,
  `register_number` VARCHAR(50) NOT NULL UNIQUE,
  `roll_number` VARCHAR(30) NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `gender` ENUM('MALE', 'FEMALE', 'OTHER') NULL,
  `date_of_birth` DATE NULL,
  `blood_group` VARCHAR(10) NULL,
  `community_category` VARCHAR(30) NULL COMMENT 'Confidential/regulated field',
  `email` VARCHAR(150) NULL,
  `phone` VARCHAR(30) NULL,
  `current_address` TEXT NULL,
  `permanent_address` TEXT NULL,
  `parent_name` VARCHAR(150) NULL,
  `parent_relation` VARCHAR(50) NULL,
  `parent_phone` VARCHAR(30) NULL,
  `parent_occupation` VARCHAR(120) NULL,
  `class_group_id` BIGINT UNSIGNED NOT NULL,
  `year_of_study` TINYINT UNSIGNED NOT NULL,
  `admission_type` ENUM('REGULAR', 'LATERAL_ENTRY') NOT NULL DEFAULT 'REGULAR',
  `academic_batch` VARCHAR(20) NOT NULL,
  `previous_education_json` JSON NULL COMMENT '10th SSLC / 12th HSC / ITI flexible schema',
  `extra_fields_json` JSON NULL COMMENT 'Configurable institutional fields',
  `photo_url` LONGTEXT NULL,
  `status` ENUM('ACTIVE', 'PASSED_OUT', 'DISCONTINUED', 'ON_LEAVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  `is_demo_data` TINYINT(1) NOT NULL DEFAULT 0,
  `deleted_at` TIMESTAMP NULL,
  `deleted_by` VARCHAR(150) NULL,
  `delete_reason` VARCHAR(255) NULL,
  `created_by` BIGINT UNSIGNED NULL,
  `updated_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_stu_class` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE RESTRICT,
  CONSTRAINT `chk_dcn_stu_year` CHECK (`year_of_study` IN (1, 2, 3)),
  INDEX `idx_dcn_stu_class` (`class_group_id`, `deleted_at`),
  INDEX `idx_dcn_stu_year_adm` (`year_of_study`, `admission_type`, `deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 7. Admission Management (References Central Student Record — Zero Duplication)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_admissions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL UNIQUE,
  `admission_number` VARCHAR(60) NOT NULL UNIQUE,
  `admission_year` SMALLINT UNSIGNED NOT NULL,
  `admission_date` DATE NULL,
  `admission_type` ENUM('REGULAR', 'LATERAL_ENTRY') NOT NULL,
  `admission_category` VARCHAR(60) NULL,
  `previous_qualification` VARCHAR(150) NULL,
  `previous_institution` VARCHAR(200) NULL,
  `qualifying_percentage` DECIMAL(5,2) NULL,
  `intake_year` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1 = Regular, 2 = Lateral Entry',
  `verification_status` ENUM('PENDING', 'VERIFIED', 'NEEDS_CORRECTION') NOT NULL DEFAULT 'PENDING',
  `remarks` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_adm_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_student_documents` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `doc_type` VARCHAR(80) NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `storage_path` VARCHAR(500) NULL,
  `ocr_source` TINYINT(1) NOT NULL DEFAULT 0,
  `ocr_confidence` DECIMAL(5,2) NULL,
  `verified_by_human` TINYINT(1) NOT NULL DEFAULT 0,
  `uploaded_by` VARCHAR(150) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_doc_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_student_history` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `event_type` ENUM('CREATED', 'UPDATED', 'PROMOTED', 'SOFT_DELETED', 'RESTORED', 'PERMANENT_DELETE_AUDIT', 'OCR_IMPORT') NOT NULL,
  `summary` VARCHAR(255) NOT NULL,
  `changed_fields_json` JSON NULL,
  `actor_name` VARCHAR(150) NULL,
  `actor_role` VARCHAR(30) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_sh_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE CASCADE,
  INDEX `idx_dcn_sh_lookup` (`student_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. Tutor Management — Separate Class Committee & Confidential Ward Meetings
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_class_committees` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `class_group_id` BIGINT UNSIGNED NOT NULL,
  `tutor_faculty_id` BIGINT UNSIGNED NULL,
  `meeting_date` DATE NOT NULL,
  `semester_label` VARCHAR(30) NULL,
  `participants_json` JSON NULL,
  `student_reps_json` JSON NULL,
  `discussion_points` TEXT NOT NULL,
  `decisions` TEXT NULL,
  `action_owner` VARCHAR(150) NULL,
  `deadline_date` DATE NULL,
  `follow_up_status` ENUM('OPEN', 'IN_PROGRESS', 'CLOSED') NOT NULL DEFAULT 'OPEN',
  `minutes_attachment` VARCHAR(500) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_cc_class` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_dcn_cc_tutor` FOREIGN KEY (`tutor_faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_ward_meetings` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `class_group_id` BIGINT UNSIGNED NOT NULL,
  `tutor_faculty_id` BIGINT UNSIGNED NULL,
  `meeting_date` DATE NOT NULL,
  `guardian_participated` TINYINT(1) NOT NULL DEFAULT 0,
  `guardian_name` VARCHAR(150) NULL,
  `meeting_mode` ENUM('IN_PERSON', 'PHONE', 'ONLINE') NOT NULL DEFAULT 'IN_PERSON',
  `purpose` VARCHAR(200) NOT NULL,
  `confidential_discussion` TEXT NOT NULL COMMENT 'RESTRICTED: Hidden from ADMIN, FACULTY & other STUDENTS',
  `action_plan` TEXT NULL,
  `next_review_date` DATE NULL,
  `follow_up_status` ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
  `attachment_path` VARCHAR(500) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_wm_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_dcn_wm_class` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_dcn_wm_tutor` FOREIGN KEY (`tutor_faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL,
  INDEX `idx_dcn_wm_class` (`class_group_id`, `meeting_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 9. Lab Management (3 Exact Laboratories: Wireless Network, Computer Networking, IoT)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_labs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(60) NOT NULL UNIQUE COMMENT 'wireless-network | computer-networking | iot',
  `name` VARCHAR(150) NOT NULL,
  `location` VARCHAR(150) NULL,
  `description` TEXT NULL,
  `in_charge_faculty_id` BIGINT UNSIGNED NULL,
  `facilities_json` JSON NULL,
  `layout_notes` TEXT NULL,
  `layout_image_url` VARCHAR(500) NULL,
  `technical_courses_json` JSON NULL COMMENT 'e.g. CCNA training conducted here',
  `photos_json` JSON NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_lab_incharge` FOREIGN KEY (`in_charge_faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_lab_hardware` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `lab_id` BIGINT UNSIGNED NOT NULL,
  `item_name` VARCHAR(150) NOT NULL,
  `category` VARCHAR(80) NOT NULL,
  `specifications` TEXT NULL,
  `quantity` INT UNSIGNED NULL COMMENT 'NULL until officially verified',
  `status` ENUM('OPERATIONAL', 'MAINTENANCE', 'RETIRED', 'UNVERIFIED') NOT NULL DEFAULT 'UNVERIFIED',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_lh_lab` FOREIGN KEY (`lab_id`) REFERENCES `dcn_labs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_lab_software` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `lab_id` BIGINT UNSIGNED NOT NULL,
  `software_name` VARCHAR(150) NOT NULL,
  `version` VARCHAR(60) NULL,
  `license_type` VARCHAR(80) NULL,
  `purpose` VARCHAR(255) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_ls_lab` FOREIGN KEY (`lab_id`) REFERENCES `dcn_labs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 10. Timetable Management (Versioning + Constraints + Free-Hour Source)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_timetable_versions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `version_label` VARCHAR(80) NOT NULL,
  `academic_term` VARCHAR(60) NOT NULL,
  `status` ENUM('DRAFT', 'VALIDATED', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `source_type` ENUM('MANUAL_UPLOAD', 'AUTO_GENERATED', 'MANUAL_ENTRY') NOT NULL,
  `source_file_name` VARCHAR(255) NULL,
  `reference_pdf_path` VARCHAR(500) NULL,
  `working_days_json` JSON NULL,
  `periods_json` JSON NULL,
  `conflict_summary_json` JSON NULL,
  `published_by` BIGINT UNSIGNED NULL,
  `published_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_dcn_tt_status` (`status`, `published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_timetable_slots` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `version_id` BIGINT UNSIGNED NOT NULL,
  `day_name` VARCHAR(20) NOT NULL,
  `period_index` TINYINT UNSIGNED NOT NULL,
  `start_time` VARCHAR(15) NULL,
  `end_time` VARCHAR(15) NULL,
  `slot_scope` ENUM('CLASS', 'LAB', 'NON_TEACHING') NOT NULL DEFAULT 'CLASS',
  `class_group_id` BIGINT UNSIGNED NULL,
  `faculty_id` BIGINT UNSIGNED NULL,
  `non_teaching_staff_id` BIGINT UNSIGNED NULL,
  `lab_id` BIGINT UNSIGNED NULL,
  `subject_name` VARCHAR(150) NULL,
  `room_label` VARCHAR(80) NULL,
  CONSTRAINT `fk_dcn_tts_ver` FOREIGN KEY (`version_id`) REFERENCES `dcn_timetable_versions`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dcn_tts_cg` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_dcn_tts_fac` FOREIGN KEY (`faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_dcn_tts_nts` FOREIGN KEY (`non_teaching_staff_id`) REFERENCES `dcn_non_teaching_staff`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_dcn_tts_lab` FOREIGN KEY (`lab_id`) REFERENCES `dcn_labs`(`id`) ON DELETE SET NULL,
  INDEX `idx_dcn_tts_freehour` (`version_id`, `day_name`, `period_index`, `faculty_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 11. Placement & Higher Studies (Strictly Separate — Admin Write Only)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_placements` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `passing_batch` VARCHAR(20) NOT NULL,
  `placement_status` ENUM('PLACED', 'OFFERED', 'NOT_PLACED', 'OPTED_OUT') NOT NULL,
  `company_name` VARCHAR(180) NULL,
  `designation` VARCHAR(120) NULL,
  `joining_date` DATE NULL,
  `is_published_aggregate` TINYINT(1) NOT NULL DEFAULT 0,
  `document_path` VARCHAR(500) NULL,
  `remarks` TEXT NULL,
  `updated_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_pl_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_higher_studies` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `passing_batch` VARCHAR(20) NOT NULL,
  `status` ENUM('ADMITTED', 'APPLIED', 'PURSUING', 'DROPPED') NOT NULL,
  `institution_name` VARCHAR(200) NULL,
  `course_program` VARCHAR(160) NULL,
  `academic_year` VARCHAR(20) NULL,
  `admission_details` TEXT NULL,
  `document_path` VARCHAR(500) NULL,
  `updated_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_hs_student` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 12. Association Activities & Events (Excludes Industrial Visits & Lab Config)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_events` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `category` ENUM('ASSOCIATION', 'WORKSHOP', 'SEMINAR', 'COMPETITION', 'CCNA_ACTIVITY', 'OTHER') NOT NULL,
  `event_date` DATE NOT NULL,
  `status` ENUM('UPCOMING', 'ONGOING', 'COMPLETED') NOT NULL DEFAULT 'UPCOMING',
  `coordinator_faculty_id` BIGINT UNSIGNED NULL,
  `description` TEXT NULL,
  `participant_count` INT UNSIGNED NULL,
  `participants_json` JSON NULL,
  `photos_json` JSON NULL,
  `report_path` VARCHAR(500) NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_ev_coord` FOREIGN KEY (`coordinator_faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 13. Industry Interaction: Technical Items (incl. Configurable MOE) & I.V.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_technical_items` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `item_type` ENUM('TECHNICAL_COURSE', 'MOE', 'JOURNAL', 'PUBLICATION', 'CERTIFICATION', 'TRAINING') NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `faculty_id` BIGINT UNSIGNED NULL,
  `item_date` DATE NULL,
  `reference_info` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `custom_fields_json` JSON NULL COMMENT 'Supports configurable MOE attributes once confirmed',
  `document_path` VARCHAR(500) NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_ti_fac` FOREIGN KEY (`faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_industrial_visits` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `industry_name` VARCHAR(200) NOT NULL,
  `location` VARCHAR(180) NULL,
  `visit_date` DATE NOT NULL,
  `duration_days` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `class_group_id` BIGINT UNSIGNED NULL,
  `in_charge_faculty_id` BIGINT UNSIGNED NULL,
  `transport_details` TEXT NULL,
  `purpose` TEXT NULL,
  `description` TEXT NULL,
  `participant_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `photos_json` JSON NULL,
  `report_path` VARCHAR(500) NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_iv_cg` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_dcn_iv_fac` FOREIGN KEY (`in_charge_faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_iv_participants` (
  `iv_id` BIGINT UNSIGNED NOT NULL,
  `student_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`iv_id`, `student_id`),
  CONSTRAINT `fk_dcn_ivp_iv` FOREIGN KEY (`iv_id`) REFERENCES `dcn_industrial_visits`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dcn_ivp_stu` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 14. Project Management (Flexible Year, Individual/Team, Milestones, Submissions)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_projects` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `team_code` VARCHAR(40) NULL,
  `title` VARCHAR(220) NOT NULL,
  `category` VARCHAR(80) NULL,
  `domain` VARCHAR(120) NULL,
  `implementation_type` ENUM('HARDWARE', 'SOFTWARE', 'BOTH') NOT NULL DEFAULT 'SOFTWARE',
  `abstract` TEXT NULL,
  `description` TEXT NULL,
  `academic_batch` VARCHAR(20) NOT NULL,
  `class_group_id` BIGINT UNSIGNED NOT NULL,
  `project_type` ENUM('INDIVIDUAL', 'TEAM') NOT NULL DEFAULT 'TEAM',
  `guide_faculty_id` BIGINT UNSIGNED NULL,
  `start_date` DATE NULL,
  `deadline_date` DATE NULL,
  `progress_pct` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `status` ENUM('PROPOSED', 'IN_PROGRESS', 'UNDER_REVIEW', 'DELAYED', 'COMPLETED') NOT NULL DEFAULT 'PROPOSED',
  `approved_by` VARCHAR(150) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dcn_prj_cg` FOREIGN KEY (`class_group_id`) REFERENCES `dcn_class_groups`(`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_dcn_prj_guide` FOREIGN KEY (`guide_faculty_id`) REFERENCES `dcn_faculty`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_project_members` (
  `project_id` BIGINT UNSIGNED NOT NULL,
  `student_id` BIGINT UNSIGNED NOT NULL,
  `member_role` VARCHAR(80) NULL,
  PRIMARY KEY (`project_id`, `student_id`),
  CONSTRAINT `fk_dcn_pm_prj` FOREIGN KEY (`project_id`) REFERENCES `dcn_projects`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dcn_pm_stu` FOREIGN KEY (`student_id`) REFERENCES `dcn_students`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dcn_project_submissions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `project_id` BIGINT UNSIGNED NOT NULL,
  `submission_type` ENUM('PROPOSAL', 'INTERMEDIATE_DOC', 'REVIEW_DOC', 'FINAL_REPORT', 'PPT', 'OTHER') NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `due_date` DATE NULL,
  `submitted_at` TIMESTAMP NULL,
  `status` ENUM('PENDING', 'SUBMITTED', 'DELAYED', 'APPROVED', 'REVISION_REQUESTED') NOT NULL DEFAULT 'PENDING',
  `file_path` VARCHAR(500) NULL,
  `remarks` TEXT NULL,
  CONSTRAINT `fk_dcn_ps_prj` FOREIGN KEY (`project_id`) REFERENCES `dcn_projects`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 15. Departmental Audit Log (Immutable Activity History)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dcn_audit_logs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `actor_user_id` BIGINT UNSIGNED NULL,
  `actor_name` VARCHAR(150) NOT NULL,
  `actor_role` VARCHAR(30) NOT NULL,
  `module` VARCHAR(80) NOT NULL,
  `action` VARCHAR(80) NOT NULL,
  `entity_id` VARCHAR(80) NULL,
  `summary` VARCHAR(500) NOT NULL,
  `metadata_json` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_dcn_audit_mod` (`module`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================================
-- ROLLBACK CONSIDERATIONS (DO NOT EXECUTE UNLESS EXPLICITLY APPROVED):
-- DROP TABLE IF EXISTS
--   dcn_audit_logs, dcn_project_submissions, dcn_project_members, dcn_projects,
--   dcn_iv_participants, dcn_industrial_visits, dcn_technical_items, dcn_events,
--   dcn_higher_studies, dcn_placements, dcn_timetable_slots, dcn_timetable_versions,
--   dcn_lab_software, dcn_lab_hardware, dcn_labs, dcn_ward_meetings,
--   dcn_class_committees, dcn_student_history, dcn_student_documents,
--   dcn_admissions, dcn_students, dcn_tutor_assignments, dcn_non_teaching_staff,
--   dcn_faculty, dcn_class_groups, dcn_settings;
-- ==============================================================================
