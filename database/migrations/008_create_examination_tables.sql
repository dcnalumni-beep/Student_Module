-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 008_create_examination_tables.sql
-- Subsystem: Examinations, Schedules & Marks Management
-- Tables Created:
--  25. examinations
--  26. examination_schedules
--  27. marks
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 25: examinations
-- Institutional assessment series (e.g., CAT 1, CAT 2, Semester Final).
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `examinations` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `type` ENUM('INTERNAL_1', 'INTERNAL_2', 'SEMESTER_FINAL', 'LAB_PRACTICAL') NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `status` ENUM('SCHEDULED', 'IN_PROGRESS', 'EVALUATION', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'SCHEDULED',
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_examinations` PRIMARY KEY (`id`),
    CONSTRAINT `fk_exams_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_exams_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_exams_sem_status` (`semester_id`, `status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Institutional examination series and master assessments';

-- ------------------------------------------------------------------------------
-- Table 26: examination_schedules
-- Subject-specific examination slots within an assessment series.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `examination_schedules` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `examination_id` INT UNSIGNED NOT NULL,
    `subject_id` INT UNSIGNED NOT NULL,
    `exam_date` DATE NOT NULL,
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `max_marks` DECIMAL(5, 2) NOT NULL,
    `passing_marks` DECIMAL(5, 2) NOT NULL,
    CONSTRAINT `pk_examination_schedules` PRIMARY KEY (`id`),
    CONSTRAINT `uq_exam_subject` UNIQUE (`examination_id`, `subject_id`),
    CONSTRAINT `fk_es_exam` FOREIGN KEY (`examination_id`)
        REFERENCES `examinations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_es_subject` FOREIGN KEY (`subject_id`)
        REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_es_passing_marks` CHECK (`passing_marks` <= `max_marks`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Subject examination slots with maximum and passing marks';

-- ------------------------------------------------------------------------------
-- Table 27: marks
-- Official student examination scores per subject schedule.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `marks` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `examination_schedule_id` BIGINT UNSIGNED NOT NULL,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `marks_obtained` DECIMAL(5, 2) NULL DEFAULT NULL,
    `is_absent` BOOLEAN NOT NULL DEFAULT FALSE,
    `grade_letter` VARCHAR(5) NULL DEFAULT NULL,
    `grade_point` DECIMAL(3, 1) NULL DEFAULT NULL,
    `evaluator_faculty_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `remarks` VARCHAR(200) NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_marks` PRIMARY KEY (`id`),
    CONSTRAINT `uq_marks_student_exam` UNIQUE (`examination_schedule_id`, `student_id`),
    CONSTRAINT `fk_marks_schedule` FOREIGN KEY (`examination_schedule_id`)
        REFERENCES `examination_schedules` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_marks_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_marks_evaluator` FOREIGN KEY (`evaluator_faculty_id`)
        REFERENCES `faculty` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_marks_student_score` (`student_id`, `grade_letter`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Student examination marks and evaluator allocations';

