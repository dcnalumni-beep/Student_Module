-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 009_create_assignment_tables.sql
-- Subsystem: Coursework, Assignments & Submissions
-- Tables Created:
--  28. assignments
--  29. submissions
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 28: assignments
-- Academic coursework and homework published by faculty.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `assignments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `subject_id` INT UNSIGNED NOT NULL,
    `faculty_id` BIGINT UNSIGNED NOT NULL,
    `section_id` INT UNSIGNED NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,
    `max_marks` SMALLINT UNSIGNED NOT NULL,
    `due_date` DATETIME NOT NULL,
    `attachment_path` VARCHAR(255) NULL DEFAULT NULL,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_assignments` PRIMARY KEY (`id`),
    CONSTRAINT `fk_assignments_subject` FOREIGN KEY (`subject_id`)
        REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_assignments_faculty` FOREIGN KEY (`faculty_id`)
        REFERENCES `faculty` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_assignments_section` FOREIGN KEY (`section_id`)
        REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_assignments_sub_sec` (`subject_id`, `section_id`, `due_date`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Coursework assignments published for sections';

-- ------------------------------------------------------------------------------
-- Table 29: submissions
-- Digital student coursework submissions and evaluation records.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `submissions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `assignment_id` BIGINT UNSIGNED NOT NULL,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `submission_date` DATETIME NOT NULL,
    `file_path` VARCHAR(255) NOT NULL,
    `file_name` VARCHAR(150) NOT NULL,
    `marks_awarded` DECIMAL(5, 2) NULL DEFAULT NULL,
    `feedback` TEXT NULL DEFAULT NULL,
    `status` ENUM('SUBMITTED', 'LATE', 'EVALUATED') NOT NULL DEFAULT 'SUBMITTED',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_submissions` PRIMARY KEY (`id`),
    CONSTRAINT `uq_submissions_student_assignment` UNIQUE (`assignment_id`, `student_id`),
    CONSTRAINT `fk_submissions_assignment` FOREIGN KEY (`assignment_id`)
        REFERENCES `assignments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_submissions_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Student assignment submissions and evaluations';

