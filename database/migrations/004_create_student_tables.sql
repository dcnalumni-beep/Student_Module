-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 004_create_student_tables.sql
-- Subsystem: Students, Progression & Parents
-- Tables Created:
--  12. students
--  13. student_semester_enrollments
--  16. parents
--  17. student_parent_relations
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 12: students
-- Authoritative master student demographic and admission record.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `students` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `department_id` INT UNSIGNED NOT NULL,
    `course_id` INT UNSIGNED NOT NULL,
    `batch_id` INT UNSIGNED NOT NULL,
    `registration_number` VARCHAR(50) NOT NULL,
    `admission_date` DATE NOT NULL,
    `date_of_birth` DATE NOT NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    `blood_group` VARCHAR(5) NULL DEFAULT NULL,
    `primary_contact_phone` VARCHAR(20) NOT NULL,
    `personal_email` VARCHAR(150) NULL DEFAULT NULL,
    `current_address` TEXT NOT NULL,
    `permanent_address` TEXT NOT NULL,
    `admission_status` ENUM('ENROLLED', 'PROMOTED', 'DETAINED', 'DISCONTINUED', 'ALUMNI', 'SUSPENDED') NOT NULL DEFAULT 'ENROLLED',
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_students` PRIMARY KEY (`id`),
    CONSTRAINT `uq_students_user_id` UNIQUE (`user_id`),
    CONSTRAINT `uq_students_reg_no` UNIQUE (`registration_number`),
    CONSTRAINT `uq_students_id_course` UNIQUE (`id`, `course_id`),
    CONSTRAINT `fk_students_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_students_course_dept` FOREIGN KEY (`course_id`, `department_id`)
        REFERENCES `courses` (`id`, `department_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_students_batch_course` FOREIGN KEY (`batch_id`, `course_id`)
        REFERENCES `batches` (`id`, `course_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_students_dept_batch` (`department_id`, `batch_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Authoritative master student demographic and admission record';

-- ------------------------------------------------------------------------------
-- Table 13: student_semester_enrollments
-- Tracks student progression across semesters and sections.
-- Supports repeat attempts and enforces single active semester via stored generated column.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `student_semester_enrollments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NOT NULL,
    `section_id` INT UNSIGNED NOT NULL,
    `roll_number` VARCHAR(30) NOT NULL,
    `attempt_number` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `enrollment_status` ENUM('ENROLLED', 'PROMOTED', 'DETAINED', 'COMPLETED', 'DROPPED', 'ON_LEAVE') NOT NULL DEFAULT 'ENROLLED',
    `is_current` BOOLEAN NOT NULL DEFAULT TRUE,
    `current_student_id` BIGINT UNSIGNED GENERATED ALWAYS AS (
        CASE WHEN `is_current` = TRUE THEN `student_id` ELSE NULL END
    ) STORED,
    `promoted_at` TIMESTAMP NULL DEFAULT NULL,
    `promoted_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `remarks` VARCHAR(255) NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_student_semester_enrollments` PRIMARY KEY (`id`),
    CONSTRAINT `uq_student_semester_attempt` UNIQUE (`student_id`, `semester_id`, `attempt_number`),
    CONSTRAINT `uq_single_current_enrollment` UNIQUE (`current_student_id`),
    CONSTRAINT `uq_section_term_roll` UNIQUE (`section_id`, `semester_id`, `roll_number`),
    CONSTRAINT `fk_sse_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_sse_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sse_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sse_section` FOREIGN KEY (`section_id`)
        REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sse_promoted_by` FOREIGN KEY (`promoted_by_user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_enrollment_current` (`student_id`, `is_current`),
    INDEX `idx_enrollment_section` (`section_id`, `semester_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Semester term progression and single active term enforcement';

-- ------------------------------------------------------------------------------
-- Table 16: parents
-- Parent and legal guardian profile registry.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `parents` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `phone_number` VARCHAR(20) NOT NULL,
    `email` VARCHAR(150) NULL DEFAULT NULL,
    `occupation` VARCHAR(100) NULL DEFAULT NULL,
    `annual_income` DECIMAL(12, 2) NULL DEFAULT NULL,
    `residential_address` TEXT NOT NULL,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_parents` PRIMARY KEY (`id`),
    CONSTRAINT `uq_parents_user_id` UNIQUE (`user_id`),
    CONSTRAINT `fk_parents_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_parents_phone` (`phone_number`),
    INDEX `idx_parents_email` (`email`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Parent and legal guardian profile registry';

-- ------------------------------------------------------------------------------
-- Table 17: student_parent_relations
-- M:N relationship linking students to one or more parents/guardians.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `student_parent_relations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `parent_id` BIGINT UNSIGNED NOT NULL,
    `relationship_type` ENUM('FATHER', 'MOTHER', 'LEGAL_GUARDIAN', 'FOSTER_PARENT', 'OTHER') NOT NULL,
    `is_primary_contact` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_access_portal` BOOLEAN NOT NULL DEFAULT TRUE,
    `emergency_priority` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_student_parent_relations` PRIMARY KEY (`id`),
    CONSTRAINT `uq_student_parent` UNIQUE (`student_id`, `parent_id`),
    CONSTRAINT `fk_spr_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_spr_parent` FOREIGN KEY (`parent_id`)
        REFERENCES `parents` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_student_primary_contact` (`student_id`, `is_primary_contact`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Student-to-parent authorization linkages';

