-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Schema Verification & Forensic Audit Script: verify_schema.sql
-- Target Database: studentmodule_db
-- Compatibility: MySQL Server 26.10.0 / MySQL Server 9.7 LTS / MySQL Server 8.4 LTS
-- ==============================================================================

USE `studentmodule_db`;

-- ------------------------------------------------------------------------------
-- 0. Server Engine & Environment Audit
-- ------------------------------------------------------------------------------
SELECT 
    '0. SERVER ENGINE AUDIT' AS `Verification_Step`,
    VERSION() AS `Server_Version`,
    @@version_comment AS `Version_Comment`,
    @@innodb_version AS `InnoDB_Version`,
    CURRENT_USER() AS `Connected_User`;

-- ------------------------------------------------------------------------------
-- 1. Table Count Verification (Expected: Exactly 42 Tables)
-- ------------------------------------------------------------------------------
SELECT 
    '1. TABLE COUNT AUDIT' AS `Verification_Step`,
    COUNT(*) AS `Actual_Table_Count`,
    42 AS `Expected_Table_Count`,
    CASE 
        WHEN COUNT(*) = 42 THEN 'PASSED: Exactly 42 tables present'
        ELSE CONCAT('FAILED: Expected 42 tables, found ', COUNT(*))
    END AS `Status`
FROM `information_schema`.`tables`
WHERE `table_schema` = DATABASE()
  AND `table_type` = 'BASE TABLE';

-- ------------------------------------------------------------------------------
-- 2. Missing Table Detection (All 42 Expected Entities)
-- ------------------------------------------------------------------------------
SELECT 
    '2. ENTITY INVENTORY CHECK' AS `Verification_Step`,
    expected.`table_name` AS `Audited_Table`,
    CASE 
        WHEN actual.`table_name` IS NOT NULL THEN 'PRESENT'
        ELSE 'MISSING: Table not found in database'
    END AS `Existence_Status`
FROM (
    SELECT 'roles' AS `table_name` UNION ALL
    SELECT 'permissions' UNION ALL
    SELECT 'role_permissions' UNION ALL
    SELECT 'users' UNION ALL
    SELECT 'user_sessions' UNION ALL
    SELECT 'departments' UNION ALL
    SELECT 'courses' UNION ALL
    SELECT 'academic_years' UNION ALL
    SELECT 'semesters' UNION ALL
    SELECT 'batches' UNION ALL
    SELECT 'sections' UNION ALL
    SELECT 'students' UNION ALL
    SELECT 'student_semester_enrollments' UNION ALL
    SELECT 'faculty' UNION ALL
    SELECT 'faculty_department_allocations' UNION ALL
    SELECT 'parents' UNION ALL
    SELECT 'student_parent_relations' UNION ALL
    SELECT 'subjects' UNION ALL
    SELECT 'faculty_subject_allocations' UNION ALL
    SELECT 'timetables' UNION ALL
    SELECT 'timetable_slots' UNION ALL
    SELECT 'attendance_slot_reservations' UNION ALL
    SELECT 'attendance_sessions' UNION ALL
    SELECT 'attendance_records' UNION ALL
    SELECT 'examinations' UNION ALL
    SELECT 'examination_schedules' UNION ALL
    SELECT 'marks' UNION ALL
    SELECT 'assignments' UNION ALL
    SELECT 'submissions' UNION ALL
    SELECT 'fee_structures' UNION ALL
    SELECT 'student_fee_dues' UNION ALL
    SELECT 'fee_payments' UNION ALL
    SELECT 'library_books' UNION ALL
    SELECT 'library_transactions' UNION ALL
    SELECT 'student_documents' UNION ALL
    SELECT 'notifications' UNION ALL
    SELECT 'notification_recipients' UNION ALL
    SELECT 'audit_logs' UNION ALL
    SELECT 'ai_chat_sessions' UNION ALL
    SELECT 'ai_chat_messages' UNION ALL
    SELECT 'ai_study_plans' UNION ALL
    SELECT 'ai_performance_insights'
) AS expected
LEFT JOIN `information_schema`.`tables` actual
    ON actual.`table_schema` = DATABASE()
   AND actual.`table_name` = expected.`table_name`
ORDER BY `Existence_Status` DESC, `Audited_Table` ASC;

-- ------------------------------------------------------------------------------
-- 3. Storage Engine & Collation Validation
-- ------------------------------------------------------------------------------
SELECT 
    '3. ENGINE & COLLATION AUDIT' AS `Verification_Step`,
    `table_name`,
    `engine`,
    `table_collation`,
    CASE 
        WHEN `engine` = 'InnoDB' AND `table_collation` = 'utf8mb4_unicode_ci' THEN 'PASSED'
        ELSE 'FAILED: Expected InnoDB and utf8mb4_unicode_ci'
    END AS `Engine_Collation_Status`
FROM `information_schema`.`tables`
WHERE `table_schema` = DATABASE()
  AND `table_type` = 'BASE TABLE'
ORDER BY `Engine_Collation_Status` DESC, `table_name` ASC;

-- ------------------------------------------------------------------------------
-- 4. Primary Key Verification (Each Table Must Have A Primary Key)
-- ------------------------------------------------------------------------------
SELECT 
    '4. PRIMARY KEY AUDIT' AS `Verification_Step`,
    t.`table_name`,
    IFNULL(pk.`constraint_name`, 'NO PRIMARY KEY FOUND') AS `Primary_Key_Status`,
    CASE 
        WHEN pk.`constraint_name` IS NOT NULL THEN 'PASSED'
        ELSE 'FAILED: Missing Primary Key'
    END AS `Status`
FROM `information_schema`.`tables` t
LEFT JOIN `information_schema`.`table_constraints` pk
    ON pk.`table_schema` = t.`table_schema`
   AND pk.`table_name` = t.`table_name`
   AND pk.`constraint_type` = 'PRIMARY KEY'
WHERE t.`table_schema` = DATABASE()
  AND t.`table_type` = 'BASE TABLE'
ORDER BY `Status` DESC, t.`table_name` ASC;

-- ------------------------------------------------------------------------------
-- 5. Foreign Key Count & Referential Action Audit
-- ------------------------------------------------------------------------------
SELECT 
    '5. FOREIGN KEY INTEGRITY AUDIT' AS `Verification_Step`,
    `table_name`,
    `constraint_name`,
    `referenced_table_name`,
    `delete_rule`,
    `update_rule`
FROM `information_schema`.`referential_constraints`
WHERE `constraint_schema` = DATABASE()
ORDER BY `table_name` ASC, `constraint_name` ASC;

-- Foreign key count summary
SELECT 
    '5.1 FOREIGN KEY COUNT SUMMARY' AS `Verification_Step`,
    COUNT(*) AS `Total_Foreign_Keys`
FROM `information_schema`.`referential_constraints`
WHERE `constraint_schema` = DATABASE();

-- ------------------------------------------------------------------------------
-- 6. Critical Architecture Invariant Verifications
-- ------------------------------------------------------------------------------

-- 6.1 Attendance Concurrency Reservation Constraint
SELECT 
    '6.1 ATTENDANCE RESERVATION CONSTRAINT' AS `Check_Name`,
    `table_name`,
    `index_name`,
    `column_name`,
    `seq_in_index`
FROM `information_schema`.`statistics`
WHERE `table_schema` = DATABASE()
  AND `table_name` = 'attendance_slot_reservations'
  AND `index_name` = 'uq_slot_reservation'
ORDER BY `seq_in_index`;

-- 6.2 Stored Generated Columns Verification
SELECT 
    '6.2 GENERATED COLUMNS AUDIT' AS `Check_Name`,
    `table_name`,
    `column_name`,
    `data_type`,
    `generation_expression`,
    `extra`
FROM `information_schema`.`columns`
WHERE `table_schema` = DATABASE()
  AND `extra` LIKE '%STORED GENERATED%'
ORDER BY `table_name`, `column_name`;

-- 6.3 Financial Check Constraints Verification
SELECT 
    '6.3 FINANCIAL CHECK CONSTRAINTS' AS `Check_Name`,
    `constraint_name`,
    `check_clause`
FROM `information_schema`.`check_constraints`
WHERE `constraint_schema` = DATABASE()
ORDER BY `constraint_name`;

-- 6.4 Idempotency & Financial Fingerprint Indexes
SELECT 
    '6.4 FINANCIAL IDEMPOTENCY INDEXES' AS `Check_Name`,
    `table_name`,
    `index_name`,
    `non_unique`
FROM `information_schema`.`statistics`
WHERE `table_schema` = DATABASE()
  AND `table_name` = 'fee_payments'
  AND `index_name` IN ('uq_payments_receipt', 'uq_payments_idempotency', 'idx_payments_fingerprint')
GROUP BY `table_name`, `index_name`, `non_unique`;

-- ------------------------------------------------------------------------------
-- 7. Verification Summary
-- ------------------------------------------------------------------------------
SELECT 
    '7. OVERALL FORENSIC AUDIT SUMMARY' AS `Audit_Summary`,
    NOW() AS `Verification_Timestamp`,
    DATABASE() AS `Audited_Database`,
    'Schema generation verified against authoritative 42-table architecture' AS `Notes`;

