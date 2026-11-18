-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 013_create_ai_tables.sql
-- Subsystem: AI Academic Mentorship & Performance Insights
-- Tables Created:
--  39. ai_chat_sessions
--  40. ai_chat_messages
--  41. ai_study_plans
--  42. ai_performance_insights
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 39: ai_chat_sessions
-- Student conversation threads with the institutional AI Assistant.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_chat_sessions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `pk_ai_chat_sessions` PRIMARY KEY (`id`),
    CONSTRAINT `fk_acs_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_ai_chat_student` (`student_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'AI chat session threads per student';

-- ------------------------------------------------------------------------------
-- Table 40: ai_chat_messages
-- Individual conversational turns within an AI chat thread.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_chat_messages` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `session_id` BIGINT UNSIGNED NOT NULL,
    `sender_type` ENUM('USER', 'ASSISTANT', 'SYSTEM') NOT NULL,
    `message_text` TEXT NOT NULL,
    `tokens_used` INT UNSIGNED NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_ai_chat_messages` PRIMARY KEY (`id`),
    CONSTRAINT `fk_acm_session` FOREIGN KEY (`session_id`)
        REFERENCES `ai_chat_sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_ai_messages_session` (`session_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Conversational dialogue exchanges in AI chat sessions';

-- ------------------------------------------------------------------------------
-- Table 41: ai_study_plans
-- Personalized revision schedules generated for students.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_study_plans` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `examination_id` INT UNSIGNED NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `daily_study_hours` DECIMAL(3, 1) NOT NULL,
    `plan_data` JSON NOT NULL,
    `status` ENUM('ACTIVE', 'ARCHIVED', 'COMPLETED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_ai_study_plans` PRIMARY KEY (`id`),
    CONSTRAINT `fk_asp_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_asp_exam` FOREIGN KEY (`examination_id`)
        REFERENCES `examinations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_study_plans_student` (`student_id`, `examination_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'AI-generated personalized exam study schedules';

-- ------------------------------------------------------------------------------
-- Table 42: ai_performance_insights
-- Deterministic risk scores and AI explainability notes for student performance.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_performance_insights` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `subject_id` INT UNSIGNED NOT NULL,
    `risk_level` ENUM('LOW', 'MODERATE', 'HIGH', 'CRITICAL') NOT NULL,
    `attendance_percentage` DECIMAL(5, 2) NOT NULL,
    `average_internal_marks` DECIMAL(5, 2) NOT NULL,
    `recommendation_text` TEXT NOT NULL,
    `generated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_ai_performance_insights` PRIMARY KEY (`id`),
    CONSTRAINT `fk_api_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_api_subject` FOREIGN KEY (`subject_id`)
        REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_insights_risk` (`risk_level`, `student_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Academic risk analytics and early-intervention insights';

