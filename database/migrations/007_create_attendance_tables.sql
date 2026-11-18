-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 007_create_attendance_tables.sql
-- Subsystem: Attendance & Concurrency Control
-- Tables Created:
--  22. attendance_slot_reservations
--  23. attendance_sessions
--  24. attendance_records
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 22: attendance_slot_reservations
-- Provides engine-level mutual exclusion between whole-section and subgroup sessions,
-- eliminating phantom insert race conditions under high concurrency.
-- TRANSACTIONAL CONCURRENCY PROTOCOL:
-- 1. Atomic Reservation: Slots are claimed in an isolated transaction using canonical
--    lock ordering: (section_id, semester_id, session_date, slot_number, session_type) ASC.
-- 2. Scope Validation:
--    - If `reservation_scope` = 'WHOLE_SECTION', child `attendance_sessions` MUST have
--      `sub_group` = 'ALL'. Any attempt to create subgroup sessions is rejected.
--    - If `reservation_scope` = 'SUBGROUP_PARTITIONED', child `attendance_sessions` MUST
--      have discrete partition labels ('BATCH_1', 'BATCH_2', etc.) and NEVER 'ALL'.
-- 3. Lock-First Atomic Cleanup: When cancelling or moving sessions, the parent slot
--    reservation row is locked first (`SELECT ... FOR UPDATE`), the session deleted,
--    remaining sessions counted, and the reservation purged only if remaining count = 0.
-- 4. Bounded Retry: Application transactions must implement a 3-attempt exponential
--    jitter backoff for transient deadlock (1213) or lock wait timeout (1205) handling.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `attendance_slot_reservations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `section_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NOT NULL,
    `session_date` DATE NOT NULL,
    `slot_number` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `session_type` ENUM('SUBJECT_PERIOD', 'DAILY_HOMEROOM') NOT NULL DEFAULT 'SUBJECT_PERIOD',
    `reservation_scope` ENUM('WHOLE_SECTION', 'SUBGROUP_PARTITIONED') NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_attendance_slot_reservations` PRIMARY KEY (`id`),
    CONSTRAINT `uq_slot_reservation` UNIQUE (`section_id`, `semester_id`, `session_date`, `slot_number`, `session_type`),
    CONSTRAINT `fk_asr_section` FOREIGN KEY (`section_id`)
        REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_asr_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_slot_date_sec` (`section_id`, `session_date`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Concurrency coordination and slot mutual exclusion reservations';

-- ------------------------------------------------------------------------------
-- Table 23: attendance_sessions
-- Authoritative roll-call sessions linked to verified slot reservations.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `attendance_sessions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `attendance_slot_id` BIGINT UNSIGNED NOT NULL,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NOT NULL,
    `section_id` INT UNSIGNED NOT NULL,
    `faculty_subject_allocation_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `subject_id` INT UNSIGNED NULL DEFAULT NULL,
    `faculty_id` BIGINT UNSIGNED NOT NULL,
    `timetable_slot_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `sub_group` VARCHAR(20) NOT NULL DEFAULT 'ALL',
    `topic_covered` VARCHAR(255) NULL DEFAULT NULL,
    `marked_by_user_id` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_attendance_sessions` PRIMARY KEY (`id`),
    CONSTRAINT `uq_session_subgroup` UNIQUE (`attendance_slot_id`, `sub_group`),
    CONSTRAINT `fk_as_slot` FOREIGN KEY (`attendance_slot_id`)
        REFERENCES `attendance_slot_reservations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_section` FOREIGN KEY (`section_id`)
        REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_fsa` FOREIGN KEY (`faculty_subject_allocation_id`)
        REFERENCES `faculty_subject_allocations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_subject` FOREIGN KEY (`subject_id`)
        REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_faculty` FOREIGN KEY (`faculty_id`)
        REFERENCES `faculty` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_as_slot_link` FOREIGN KEY (`timetable_slot_id`)
        REFERENCES `timetable_slots` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_as_marked_by` FOREIGN KEY (`marked_by_user_id`)
        REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_attendance_fsa` (`faculty_subject_allocation_id`),
    INDEX `idx_attendance_sem_sec` (`semester_id`, `section_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Roll-call session records linked to reservations';

-- ------------------------------------------------------------------------------
-- Table 24: attendance_records
-- Individual student presence records within an attendance session.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `attendance_records` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `session_id` BIGINT UNSIGNED NOT NULL,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `status` ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED') NOT NULL,
    `remarks` VARCHAR(150) NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_attendance_records` PRIMARY KEY (`id`),
    CONSTRAINT `uq_attendance_student_session` UNIQUE (`session_id`, `student_id`),
    CONSTRAINT `fk_ar_session` FOREIGN KEY (`session_id`)
        REFERENCES `attendance_sessions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_ar_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_attendance_student_status` (`student_id`, `status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Student attendance status per roll-call session';

