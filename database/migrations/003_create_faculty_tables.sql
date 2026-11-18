-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 003_create_faculty_tables.sql
-- Subsystem: Faculty & Academic Workload
-- Tables Created:
--  14. faculty
--  15. faculty_department_allocations
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 14: faculty
-- Institutional faculty credentials and employee records.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `faculty` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `employee_id` VARCHAR(50) NOT NULL,
    `designation` VARCHAR(100) NOT NULL,
    `qualification` VARCHAR(150) NOT NULL,
    `joining_date` DATE NOT NULL,
    `specialization` VARCHAR(200) NULL DEFAULT NULL,
    `employment_type` ENUM('PERMANENT', 'CONTRACT', 'VISITING') NOT NULL DEFAULT 'PERMANENT',
    `status` ENUM('ACTIVE', 'ON_LEAVE', 'RELIEVED') NOT NULL DEFAULT 'ACTIVE',
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_faculty` PRIMARY KEY (`id`),
    CONSTRAINT `uq_faculty_user_id` UNIQUE (`user_id`),
    CONSTRAINT `uq_faculty_emp_id` UNIQUE (`employee_id`),
    CONSTRAINT `fk_faculty_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_faculty_status` (`status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Faculty profiles and institutional employment credentials';

-- ------------------------------------------------------------------------------
-- Table 15: faculty_department_allocations
-- Tracks primary and secondary cross-departmental postings.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `faculty_department_allocations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `faculty_id` BIGINT UNSIGNED NOT NULL,
    `department_id` INT UNSIGNED NOT NULL,
    `is_primary` BOOLEAN NOT NULL DEFAULT TRUE,
    `assigned_date` DATE NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_faculty_dept_alloc` PRIMARY KEY (`id`),
    CONSTRAINT `uq_faculty_dept` UNIQUE (`faculty_id`, `department_id`),
    CONSTRAINT `fk_fda_faculty` FOREIGN KEY (`faculty_id`)
        REFERENCES `faculty` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_fda_department` FOREIGN KEY (`department_id`)
        REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Cross-department faculty assignments and primary designations';

