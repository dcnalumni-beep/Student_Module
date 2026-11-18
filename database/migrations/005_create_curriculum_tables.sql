-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 005_create_curriculum_tables.sql
-- Subsystem: Curriculum & Faculty Allocations
-- Tables Created:
--  18. subjects
--  19. faculty_subject_allocations
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 18: subjects
-- Curriculum course units and academic subjects.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `subjects` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `department_id` INT UNSIGNED NOT NULL,
    `course_id` INT UNSIGNED NOT NULL,
    `code` VARCHAR(30) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `semester_number` TINYINT UNSIGNED NOT NULL,
    `credits` DECIMAL(3, 1) NOT NULL,
    `type` ENUM('THEORY', 'LABORATORY', 'ELECTIVE', 'PROJECT') NOT NULL,
    `max_internal_marks` SMALLINT UNSIGNED NOT NULL DEFAULT 40,
    `max_external_marks` SMALLINT UNSIGNED NOT NULL DEFAULT 60,
    `syllabus_summary` TEXT NULL DEFAULT NULL,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_subjects` PRIMARY KEY (`id`),
    CONSTRAINT `uq_subjects_code` UNIQUE (`code`),
    CONSTRAINT `fk_subjects_department` FOREIGN KEY (`department_id`)
        REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_subjects_course` FOREIGN KEY (`course_id`)
        REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_subjects_course_sem` (`course_id`, `semester_number`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Curriculum course subjects and credit definitions';

-- ------------------------------------------------------------------------------
-- Table 19: faculty_subject_allocations
-- Assigns teachers to subjects and sections for an active semester.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `faculty_subject_allocations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `faculty_id` BIGINT UNSIGNED NOT NULL,
    `subject_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NOT NULL,
    `section_id` INT UNSIGNED NOT NULL,
    `is_coordinator` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_faculty_subject_allocations` PRIMARY KEY (`id`),
    CONSTRAINT `uq_faculty_sub_sec` UNIQUE (`faculty_id`, `subject_id`, `semester_id`, `section_id`),
    CONSTRAINT `fk_fsa_faculty` FOREIGN KEY (`faculty_id`)
        REFERENCES `faculty` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fsa_subject` FOREIGN KEY (`subject_id`)
        REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fsa_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fsa_section` FOREIGN KEY (`section_id`)
        REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_fsa_section_semester` (`section_id`, `semester_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Faculty teaching allocations per subject, semester, and section';

