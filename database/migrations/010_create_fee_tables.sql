-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 010_create_fee_tables.sql
-- Subsystem: Fee Management & Double-Entry Ledger
-- Tables Created:
--  30. fee_structures
--  31. student_fee_dues
--  32. fee_payments
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 30: fee_structures
-- Institutional fee master schedules supporting annual, semester-wise, and one-time fees.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `fee_structures` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `course_id` INT UNSIGNED NOT NULL,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NULL DEFAULT NULL,
    `fee_period_type` ENUM('ANNUAL', 'SEMESTER_WISE', 'ONE_TIME') NOT NULL,
    `fee_term_key` INT UNSIGNED GENERATED ALWAYS AS (COALESCE(`semester_id`, 0)) STORED,
    `quota_category` ENUM('GENERAL', 'MANAGEMENT', 'SCHOLARSHIP', 'GOVERNMENT') NOT NULL DEFAULT 'GENERAL',
    `tuition_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `laboratory_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `library_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `development_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `examination_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `other_charges` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `total_fee` DECIMAL(12, 2) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_fee_structures` PRIMARY KEY (`id`),
    CONSTRAINT `uq_fee_structure_scope` UNIQUE (`course_id`, `academic_year_id`, `fee_term_key`, `quota_category`, `fee_period_type`),
    CONSTRAINT `fk_fs_course` FOREIGN KEY (`course_id`)
        REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fs_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fs_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Institutional fee structures and term schedules';

-- ------------------------------------------------------------------------------
-- Table 31: student_fee_dues
-- Specific fee assessment owed by a student for an academic term.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `student_fee_dues` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `fee_structure_id` INT UNSIGNED NOT NULL,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NULL DEFAULT NULL,
    `gross_amount` DECIMAL(12, 2) NOT NULL,
    `concession_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `concession_reason` VARCHAR(255) NULL DEFAULT NULL,
    `net_payable` DECIMAL(12, 2) NOT NULL,
    `paid_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `balance_amount` DECIMAL(12, 2) NOT NULL,
    `due_date` DATE NOT NULL,
    `status` ENUM('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE') NOT NULL DEFAULT 'UNPAID',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_student_fee_dues` PRIMARY KEY (`id`),
    CONSTRAINT `fk_sfd_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sfd_structure` FOREIGN KEY (`fee_structure_id`)
        REFERENCES `fee_structures` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sfd_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sfd_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_sfd_concession` CHECK (`concession_amount` >= 0.00),
    CONSTRAINT `chk_sfd_net_payable` CHECK (`net_payable` >= 0.00),
    CONSTRAINT `chk_sfd_paid_amount` CHECK (`paid_amount` >= 0.00),
    CONSTRAINT `chk_sfd_balance` CHECK (`balance_amount` >= 0.00),
    CONSTRAINT `chk_sfd_paid_le_net` CHECK (`paid_amount` <= `net_payable`),
    INDEX `idx_dues_student_term` (`student_id`, `academic_year_id`, `semester_id`),
    INDEX `idx_dues_status` (`status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Student fee assessment ledger with mathematical non-negative constraints';

-- ------------------------------------------------------------------------------
-- Table 32: fee_payments
-- Transactional ledger of fee payments, refunds, and adjustments with immutable audit lineage.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `fee_payments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_fee_due_id` BIGINT UNSIGNED NOT NULL,
    `parent_payment_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `idempotency_key` VARCHAR(128) NULL DEFAULT NULL,
    `request_fingerprint` CHAR(64) NULL DEFAULT NULL,
    `receipt_number` VARCHAR(50) NOT NULL,
    `transaction_type` ENUM('PAYMENT', 'REFUND', 'REVERSAL') NOT NULL DEFAULT 'PAYMENT',
    `amount` DECIMAL(12, 2) NOT NULL,
    `payment_date` DATETIME NOT NULL,
    `payment_mode` ENUM('CASH', 'CHEQUE', 'DEMAND_DRAFT', 'ONLINE_TRANSFER', 'UPI', 'CARD') NOT NULL,
    `transaction_reference` VARCHAR(100) NULL DEFAULT NULL,
    `received_by_user_id` BIGINT UNSIGNED NOT NULL,
    `status` ENUM('PENDING', 'SUCCESS', 'FAILED', 'BOUNCED') NOT NULL DEFAULT 'PENDING',
    `remarks` VARCHAR(255) NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_fee_payments` PRIMARY KEY (`id`),
    CONSTRAINT `uq_payments_receipt` UNIQUE (`receipt_number`),
    CONSTRAINT `uq_payments_idempotency` UNIQUE (`idempotency_key`),
    CONSTRAINT `fk_fp_due` FOREIGN KEY (`student_fee_due_id`)
        REFERENCES `student_fee_dues` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fp_parent` FOREIGN KEY (`parent_payment_id`)
        REFERENCES `fee_payments` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_fp_received_by` FOREIGN KEY (`received_by_user_id`)
        REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_fp_amount` CHECK (`amount` > 0.00),
    CONSTRAINT `chk_fp_parent_ref` CHECK (
        (`transaction_type` = 'PAYMENT' AND `parent_payment_id` IS NULL)
        OR
        (`transaction_type` IN ('REFUND', 'REVERSAL') AND `parent_payment_id` IS NOT NULL)
    ),
    INDEX `idx_payments_due` (`student_fee_due_id`),
    INDEX `idx_payments_parent` (`parent_payment_id`),
    INDEX `idx_payments_fingerprint` (`request_fingerprint`),
    INDEX `idx_payments_status_type` (`status`, `transaction_type`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Immutable fee transaction ledger with compensating refund/reversal lineage';

