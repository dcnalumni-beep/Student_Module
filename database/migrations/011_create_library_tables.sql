-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Database Migration: 011_create_library_tables.sql
-- Subsystem: Library Circulation & Student Documents
-- Tables Created:
--  33. library_books
--  34. library_transactions
--  35. student_documents
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Table 33: library_books
-- Institutional book inventory catalog and tracking.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `library_books` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `isbn` VARCHAR(20) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `author` VARCHAR(150) NOT NULL,
    `publisher` VARCHAR(150) NULL DEFAULT NULL,
    `edition` VARCHAR(20) NULL DEFAULT NULL,
    `department_id` INT UNSIGNED NULL DEFAULT NULL,
    `rack_location` VARCHAR(50) NULL DEFAULT NULL,
    `total_copies` SMALLINT UNSIGNED NOT NULL,
    `available_copies` SMALLINT UNSIGNED NOT NULL,
    `deleted_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_library_books` PRIMARY KEY (`id`),
    CONSTRAINT `uq_books_isbn` UNIQUE (`isbn`),
    CONSTRAINT `fk_lb_dept` FOREIGN KEY (`department_id`)
        REFERENCES `departments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_books_title_author` (`title`, `author`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Library book catalogue and physical stock count';

-- ------------------------------------------------------------------------------
-- Table 34: library_transactions
-- Book circulation, borrowing, return, and overdue fine ledger.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `library_transactions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `book_id` INT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `issued_date` DATE NOT NULL,
    `due_date` DATE NOT NULL,
    `returned_date` DATE NULL DEFAULT NULL,
    `fine_amount` DECIMAL(7, 2) NOT NULL DEFAULT 0.00,
    `status` ENUM('ISSUED', 'RETURNED', 'OVERDUE', 'LOST') NOT NULL DEFAULT 'ISSUED',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_library_transactions` PRIMARY KEY (`id`),
    CONSTRAINT `fk_lt_book` FOREIGN KEY (`book_id`)
        REFERENCES `library_books` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_lt_user` FOREIGN KEY (`user_id`)
        REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_library_user_status` (`user_id`, `status`),
    INDEX `idx_library_due` (`due_date`, `status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Book loan circulation ledger and overdue fine records';

-- ------------------------------------------------------------------------------
-- Table 35: student_documents
-- Digital archive of official student identity and academic credentials.
-- ARCHITECTURAL SECURITY SPECIFICATION:
-- 1. Private Storage: Files must NEVER be stored in public web-accessible roots.
-- 2. Opaque Identifiers: `file_path` must store non-enumerable, opaque storage
--    keys or UUIDs (e.g., 'docs/sec_uuid.enc') rather than literal filesystem paths.
-- 3. Authenticated Download: Direct file access is strictly prohibited. All document
--    retrieval MUST route through authenticated streaming endpoints with RBAC checks
--    (SUPER_ADMIN, HOD of department, or owning student only).
-- 4. National ID Protection: Sensitive documents (AADHAAR_ID, COMMUNITY_CERTIFICATE)
--    require encryption-at-rest and strict access auditing in `audit_logs`.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `student_documents` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `student_id` BIGINT UNSIGNED NOT NULL,
    `document_type` ENUM('10TH_MARKSHEET', '12TH_MARKSHEET', 'TRANSFER_CERTIFICATE', 'AADHAAR_ID', 'COMMUNITY_CERTIFICATE', 'PHOTO') NOT NULL,
    `file_path` VARCHAR(255) NOT NULL,
    `file_name` VARCHAR(150) NOT NULL,
    `mime_type` VARCHAR(50) NOT NULL,
    `verification_status` ENUM('PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `verified_by_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `pk_student_documents` PRIMARY KEY (`id`),
    CONSTRAINT `fk_sd_student` FOREIGN KEY (`student_id`)
        REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_sd_verified_by` FOREIGN KEY (`verified_by_user_id`)
        REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_docs_student_type` (`student_id`, `document_type`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Digital archive of student certificates and identity verification documents';

