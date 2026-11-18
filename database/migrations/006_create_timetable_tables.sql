-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 006_create_timetable_tables.sql
-- Subsystem: Timetables & Scheduling
-- Tables Created:
--  20. timetables
--  21. timetable_slots
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 20: timetables
-- Master timetable schedule header supporting versioning and historical retention.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `timetables` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `academic_year_id` INT UNSIGNED NOT NULL,
    `semester_id` INT UNSIGNED NOT NULL,
    `section_id` INT UNSIGNED NOT NULL,
    `version_code` VARCHAR(20) NOT NULL DEFAULT 'v1.0',
    `effective_from` DATE NOT NULL,
    `effective_to` DATE NULL DEFAULT NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'SUPERSEDED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `created_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `approved_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_timetables` PRIMARY KEY (`id`),
    CONSTRAINT `fk_timetables_academic_year` FOREIGN KEY (`academic_year_id`)
        REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_timetables_semester` FOREIGN KEY (`semester_id`)
        REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_timetables_section` FOREIGN KEY (`section_id`)
        REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_timetables_created_by` FOREIGN KEY (`created_by_user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `fk_timetables_approved_by` FOREIGN KEY (`approved_by_user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_timetables_active` (`section_id`, `semester_id`, `status`),
    INDEX `idx_timetables_effective` (`effective_from`, `effective_to`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Timetable master version headers';

-- ------------------------------------------------------------------------------
-- Table 21: timetable_slots
-- Individual weekly period slots within an active timetable version.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `timetable_slots` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `timetable_id` BIGINT UNSIGNED NOT NULL,
    `faculty_subject_allocation_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `subject_id` INT UNSIGNED NOT NULL,
    `faculty_id` BIGINT UNSIGNED NOT NULL,
    `day_of_week` ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY') NOT NULL,
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `room_number` VARCHAR(50) NOT NULL,
    CONSTRAINT `pk_timetable_slots` PRIMARY KEY (`id`),
    CONSTRAINT `fk_slots_timetable` FOREIGN KEY (`timetable_id`)
        REFERENCES `timetables` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_slots_fsa` FOREIGN KEY (`faculty_subject_allocation_id`)
        REFERENCES `faculty_subject_allocations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_slots_subject` FOREIGN KEY (`subject_id`)
        REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_slots_faculty` FOREIGN KEY (`faculty_id`)
        REFERENCES `faculty` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_slots_timetable` (`timetable_id`),
    INDEX `idx_slots_faculty_conflict` (`faculty_id`, `day_of_week`, `start_time`, `end_time`),
    INDEX `idx_slots_room_conflict` (`room_number`, `day_of_week`, `start_time`, `end_time`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Weekly timetable slots with room and faculty scheduling';

