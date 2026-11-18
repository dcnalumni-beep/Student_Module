-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 002_create_institutional_tables.sql
-- Subsystem: Institutional Structure & Academic Hierarchy
-- Tables Created:
--   6. departments
--   7. courses
--   8. academic_years
--   9. semesters
--  10. batches
--  11. sections
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 6: departments
-- Academic departments (e.g., Computer Science, Mechanical Engineering).
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `departments` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(20) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `hod_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_departments` PRIMARY KEY (`id`),
    CONSTRAINT `uq_departments_code` UNIQUE (`code`),
    CONSTRAINT `fk_departments_hod` FOREIGN KEY (`hod_user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_departments_hod` (`hod_user_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Academic departments';

-- ------------------------------------------------------------------------------
-- Table 7: courses
-- Degree programs offered by academic departments.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `courses` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `department_id` INT UNSIGNED NOT NULL,
    `code` VARCHAR(20) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `duration_years` TINYINT UNSIGNED NOT NULL,
    `total_semesters` TINYINT UNSIGNED NOT NULL,
    `degree_level` ENUM('UNDERGRADUATE', 'POSTGRADUATE', 'DIPLOMA') NOT NULL,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_courses` PRIMARY KEY (`id`),
    CONSTRAINT `uq_courses_code` UNIQUE (`code`),
    CONSTRAINT `uq_courses_id_dept` UNIQUE (`id`, `department_id`),
    CONSTRAINT `fk_courses_department` FOREIGN KEY (`department_id`)
        REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_courses_dept` (`department_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Degree programs offered by departments';

-- ------------------------------------------------------------------------------
-- Table 8: academic_years
-- Institutional operational calendar years.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `academic_years` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(20) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `is_current` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_academic_years` PRIMARY KEY (`id`),
    CONSTRAINT `uq_academic_years_code` UNIQUE (`code`),
    INDEX `idx_academic_years_current` (`is_current`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Institutional calendar years';

-- ------------------------------------------------------------------------------
-- Table 9: semesters
-- Operational semester terms within academic years.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `semesters` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `course_id` INT UNSIGNED NOT NULL,
    `semester_number` TINYINT UNSIGNED NOT NULL,
    `type` ENUM('ODD', 'EVEN') NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `status` ENUM('UPCOMING', 'ACTIVE', 'COMPLETED') NOT NULL DEFAULT 'UPCOMING',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_semesters` PRIMARY KEY (`id`),
    CONSTRAINT `uq_semester_term` UNIQUE (`academic_year_id`, `course_id`, `semester_number`),
    CONSTRAINT `uq_semesters_id_course` UNIQUE (`id`, `course_id`),
    CONSTRAINT `fk_semesters_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_semesters_course` FOREIGN KEY (`course_id`)
        REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_semesters_status` (`status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Academic semester terms';

-- ------------------------------------------------------------------------------
-- Table 10: batches
-- Student admission cohorts.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `batches` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `course_id` INT UNSIGNED NOT NULL,
    `name` VARCHAR(50) NOT NULL,
    `admission_year` YEAR NOT NULL,
    `graduation_year` YEAR NOT NULL,
    `current_semester_id` INT UNSIGNED NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_batches` PRIMARY KEY (`id`),
    CONSTRAINT `uq_batches_course_year` UNIQUE (`course_id`, `admission_year`),
    CONSTRAINT `uq_batches_id_course` UNIQUE (`id`, `course_id`),
    CONSTRAINT `fk_batches_course` FOREIGN KEY (`course_id`)
        REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_batches_current_sem` FOREIGN KEY (`current_semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Student admission cohorts';

-- ------------------------------------------------------------------------------
-- Table 11: sections
-- Class subdivisions for practicals and lectures.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sections` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `batch_id` INT UNSIGNED NOT NULL,
    `name` VARCHAR(20) NOT NULL,
    `capacity` SMALLINT UNSIGNED NOT NULL DEFAULT 60,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_sections` PRIMARY KEY (`id`),
    CONSTRAINT `uq_sections_batch_name` UNIQUE (`batch_id`, `name`),
    CONSTRAINT `uq_sections_id_batch` UNIQUE (`id`, `batch_id`),
    CONSTRAINT `fk_sections_batch` FOREIGN KEY (`batch_id`)
        REFERENCES `batches` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Class section subdivisions';

