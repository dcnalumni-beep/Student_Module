-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 012_create_notification_and_audit_tables.sql
-- Subsystem: Notifications & System Auditing
-- Tables Created:
--  36. notifications
--  37. notification_recipients
--  38. audit_logs
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 36: notifications
-- Institutional broadcasts, alerts, and system warnings.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `notifications` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `sender_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `title` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `type` ENUM('ACADEMIC_ALERT', 'EXAM_NOTICE', 'ATTENDANCE_SHORTAGE', 'FEE_REMINDER', 'GENERAL_ANNOUNCEMENT') NOT NULL,
    `priority` ENUM('LOW', 'NORMAL', 'URGENT') NOT NULL DEFAULT 'NORMAL',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_notifications` PRIMARY KEY (`id`),
    CONSTRAINT `fk_notif_sender` FOREIGN KEY (`sender_user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_notifications_type` (`type`, `priority`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Master institutional notification broadcasts';

-- ------------------------------------------------------------------------------
-- Table 37: notification_recipients
-- Target recipient junction table tracking delivery and read status.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `notification_recipients` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `notification_id` BIGINT UNSIGNED NOT NULL,
    `recipient_user_id` BIGINT UNSIGNED NOT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
    `read_at` TIMESTAMP NULL DEFAULT NULL,
    CONSTRAINT `pk_notification_recipients` PRIMARY KEY (`id`),
    CONSTRAINT `uq_notif_recipient` UNIQUE (`notification_id`, `recipient_user_id`),
    CONSTRAINT `fk_nr_notification` FOREIGN KEY (`notification_id`)
        REFERENCES `notifications` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_nr_recipient` FOREIGN KEY (`recipient_user_id`)
        REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_user_unread` (`recipient_user_id`, `is_read`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Notification recipient delivery tracking and read receipts';

-- ------------------------------------------------------------------------------
-- Table 38: audit_logs
-- Immutable compliance and security ledger.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `action` VARCHAR(50) NOT NULL,
    `entity_type` VARCHAR(50) NOT NULL,
    `entity_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `ip_address` VARCHAR(45) NOT NULL,
    `user_agent` VARCHAR(255) NULL DEFAULT NULL,
    `changes` JSON NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_audit_logs` PRIMARY KEY (`id`),
    CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_audit_user` (`user_id`),
    INDEX `idx_audit_entity` (`entity_type`, `entity_id`),
    INDEX `idx_audit_created` (`created_at`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Immutable institutional audit and compliance trail';

