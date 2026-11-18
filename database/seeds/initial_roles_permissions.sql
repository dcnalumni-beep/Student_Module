-- ==============================================================================
-- STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
-- Seed Script: initial_roles_permissions.sql
-- Subsystem: RBAC Roles, Granular Capabilities & System Master Accounts
-- Storage Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Insert System Roles
-- ------------------------------------------------------------------------------
INSERT INTO `roles` (`id`, `code`, `name`, `description`) VALUES
(1, 'SUPER_ADMIN', 'Super Administrator', 'Institutional IT and infrastructure administrator with complete operational and administrative privileges'),
(2, 'PRINCIPAL', 'Executive Principal', 'Institutional executive leader with cross-departmental read access, circular broadcasting, and academic approvals'),
(3, 'HOD', 'Head of Department', 'Departmental academic administrator managing departmental faculty, subject allocations, and timetables'),
(4, 'FACULTY', 'Teaching Faculty', 'Course instructors and academic advisors managing roll-call sessions, student grading, and assignments'),
(5, 'STUDENT', 'Enrolled Student', 'Primary academic beneficiary accessing personal timetable, attendance status, course materials, and AI mentorship'),
(6, 'PARENT', 'Parent / Legal Guardian', 'Guardian accessing student performance metrics, attendance shortage alerts, and fee payment portals')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`);

-- ------------------------------------------------------------------------------
-- 2. Insert Granular System Permissions
-- ------------------------------------------------------------------------------
INSERT INTO `permissions` (`module`, `action`, `code`, `description`) VALUES
-- Identity & User Management
('USER', 'CREATE', 'USER_CREATE', 'Provision new institutional user accounts and credentials'),
('USER', 'READ', 'USER_READ', 'View user account profiles and credential status'),
('USER', 'UPDATE', 'USER_UPDATE', 'Modify user details, status, or reset credentials'),
('USER', 'DELETE', 'USER_DELETE', 'Soft-delete or deactivate user accounts'),
('USER', 'ROLE_MANAGE', 'ROLE_MANAGE', 'Manage roles and role-permission assignments'),

-- Institutional Hierarchy
('INSTITUTION', 'DEPT_MANAGE', 'DEPT_MANAGE', 'Create, update, and manage academic departments'),
('INSTITUTION', 'DEPT_READ', 'DEPT_READ', 'View academic departments and assigned heads'),
('INSTITUTION', 'COURSE_MANAGE', 'COURSE_MANAGE', 'Configure degree programs and curriculums'),
('INSTITUTION', 'COURSE_READ', 'COURSE_READ', 'View degree programs and courses'),
('INSTITUTION', 'CALENDAR_MANAGE', 'CALENDAR_MANAGE', 'Manage academic calendar years, semesters, batches, and sections'),
('INSTITUTION', 'CALENDAR_READ', 'CALENDAR_READ', 'View calendar years, terms, cohorts, and sections'),

-- Student Management
('STUDENT', 'CREATE', 'STUDENT_CREATE', 'Register and admit new student demographic profiles'),
('STUDENT', 'READ', 'STUDENT_READ', 'View student demographic profiles and records'),
('STUDENT', 'UPDATE', 'STUDENT_UPDATE', 'Update student contact and demographic information'),
('STUDENT', 'DELETE', 'STUDENT_DELETE', 'Soft-delete or mark student profiles as inactive'),
('STUDENT', 'PROMOTED_SIGN', 'STUDENT_PROMOTED_SIGN', 'Perform official semester progression sign-off'),
('STUDENT', 'ENROLLMENT_READ', 'STUDENT_ENROLLMENT_READ', 'View student term progression and historical roll numbers'),

-- Faculty Management
('FACULTY', 'CREATE', 'FACULTY_CREATE', 'Create faculty employee profiles'),
('FACULTY', 'READ', 'FACULTY_READ', 'View faculty profiles, employment details, and designations'),
('FACULTY', 'UPDATE', 'FACULTY_UPDATE', 'Update faculty designations and qualifications'),
('FACULTY', 'DELETE', 'FACULTY_DELETE', 'Soft-delete or relieve faculty employees'),
('FACULTY', 'ALLOCATION_MANAGE', 'FACULTY_ALLOCATION_MANAGE', 'Assign faculty to departments, subjects, and sections'),
('FACULTY', 'ALLOCATION_READ', 'FACULTY_ALLOCATION_READ', 'View faculty teaching allocations'),

-- Curriculum & Timetables
('CURRICULUM', 'SUBJECT_MANAGE', 'SUBJECT_MANAGE', 'Create and modify syllabus course units and credits'),
('CURRICULUM', 'SUBJECT_READ', 'SUBJECT_READ', 'View syllabus course units and subjects'),
('TIMETABLE', 'CREATE', 'TIMETABLE_CREATE', 'Draft timetable versions and period slots'),
('TIMETABLE', 'READ', 'TIMETABLE_READ', 'View published timetable schedules and slots'),
('TIMETABLE', 'APPROVE', 'TIMETABLE_APPROVE', 'Formally approve and activate timetable versions'),

-- Attendance Management
('ATTENDANCE', 'SLOT_RESERVE', 'ATTENDANCE_SLOT_RESERVE', 'Reserve schedule slots for attendance sessions'),
('ATTENDANCE', 'RECORD_CREATE', 'ATTENDANCE_RECORD_CREATE', 'Conduct and submit attendance roll-call sessions'),
('ATTENDANCE', 'RECORD_UPDATE', 'ATTENDANCE_RECORD_UPDATE', 'Modify recorded attendance during rectification windows'),
('ATTENDANCE', 'READ', 'ATTENDANCE_READ', 'Inspect section and student attendance logs'),
('ATTENDANCE', 'AUDIT', 'ATTENDANCE_AUDIT', 'Audit attendance trends and generate shortage alerts'),

-- Examinations & Assessment
('EXAMINATION', 'MANAGE', 'EXAM_MANAGE', 'Create and configure institutional examination series'),
('EXAMINATION', 'READ', 'EXAM_READ', 'View examination schedules and timings'),
('EXAMINATION', 'SCHEDULE_MANAGE', 'EXAM_SCHEDULE_MANAGE', 'Configure subject exam dates, maximum, and passing marks'),
('MARKS', 'ENTRY', 'MARKS_ENTRY', 'Submit raw marks obtained by students in exams'),
('MARKS', 'UPDATE', 'MARKS_UPDATE', 'Modify scored marks prior to final publication'),
('MARKS', 'PUBLISH', 'MARKS_PUBLISH', 'Officially publish examination marks and calculate grades'),
('MARKS', 'READ', 'MARKS_READ', 'View student scorecards and grade summaries'),

-- Coursework & Assignments
('ASSIGNMENT', 'CREATE', 'ASSIGNMENT_CREATE', 'Publish coursework assignments for sections'),
('ASSIGNMENT', 'READ', 'ASSIGNMENT_READ', 'View coursework assignments and due dates'),
('ASSIGNMENT', 'SUBMIT', 'ASSIGNMENT_SUBMIT', 'Upload coursework submissions'),
('ASSIGNMENT', 'GRADE', 'ASSIGNMENT_GRADE', 'Grade assignment submissions and provide feedback'),

-- Fees & Double-Entry Ledger
('FEES', 'STRUCTURE_MANAGE', 'FEE_STRUCTURE_MANAGE', 'Configure fee categories, tuition amounts, and fee terms'),
('FEES', 'DUES_MANAGE', 'FEE_DUES_MANAGE', 'Assess student fee dues and apply concessions'),
('FEES', 'PAYMENT_COLLECT', 'FEE_PAYMENT_COLLECT', 'Process fee payments and issue receipts'),
('FEES', 'REFUND_PROCESS', 'FEE_REFUND_PROCESS', 'Issue compensating fee refunds within available pool'),
('FEES', 'REVERSAL_PROCESS', 'FEE_REVERSAL_PROCESS', 'Record merchant bank payment reversals'),
('FEES', 'READ', 'FEE_READ', 'View fee structures, dues, payments, and financial ledger'),

-- Library Circulation
('LIBRARY', 'BOOK_MANAGE', 'LIBRARY_BOOK_MANAGE', 'Add, modify, and track physical library books'),
('LIBRARY', 'BOOK_READ', 'LIBRARY_BOOK_READ', 'Browse library book catalog and availability'),
('LIBRARY', 'CIRCULATION', 'LIBRARY_CIRCULATION', 'Issue, return, and assess fines for library loans'),

-- Student Documents
('DOCUMENT', 'UPLOAD', 'DOCUMENT_UPLOAD', 'Upload student identification and educational credentials'),
('DOCUMENT', 'VERIFY', 'DOCUMENT_VERIFY', 'Review and verify authenticity of uploaded student documents'),
('DOCUMENT', 'READ', 'DOCUMENT_READ', 'Inspect uploaded student credentials'),

-- Notifications & Audit
('NOTIFICATION', 'BROADCAST_GLOBAL', 'NOTIF_BROADCAST_GLOBAL', 'Publish institution-wide emergency and academic circulars'),
('NOTIFICATION', 'BROADCAST_DEPT', 'NOTIF_BROADCAST_DEPT', 'Publish departmental announcements'),
('NOTIFICATION', 'READ', 'NOTIF_READ', 'View delivered notifications and mark as read'),
('AUDIT', 'READ', 'AUDIT_READ', 'Inspect system security logs, financial lineage, and changes'),

-- AI Academic Assistant
('AI', 'CHAT_ACCESS', 'AI_CHAT_ACCESS', 'Interact with institutional AI academic assistant'),
('AI', 'STUDY_PLAN_GENERATE', 'AI_STUDY_PLAN_GENERATE', 'Generate personalized revision schedules and plans'),
('AI', 'INSIGHTS_READ', 'AI_INSIGHTS_READ', 'View predictive academic risk scores and explainability insights')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`);

-- ------------------------------------------------------------------------------
-- 3. Map Granular Permissions to Roles (role_permissions)
-- ------------------------------------------------------------------------------

-- 3.1 SUPER_ADMIN: Granted ALL defined permissions
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- 3.2 PRINCIPAL: Executive institutional read, oversight, and circular broadcasting
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions`
WHERE `code` IN (
    'USER_READ', 'DEPT_READ', 'COURSE_READ', 'CALENDAR_READ',
    'STUDENT_READ', 'STUDENT_ENROLLMENT_READ', 'FACULTY_READ', 'FACULTY_ALLOCATION_READ',
    'SUBJECT_READ', 'TIMETABLE_READ', 'TIMETABLE_APPROVE',
    'ATTENDANCE_READ', 'ATTENDANCE_AUDIT',
    'EXAM_READ', 'MARKS_READ', 'MARKS_PUBLISH',
    'ASSIGNMENT_READ', 'FEE_READ', 'LIBRARY_BOOK_READ',
    'DOCUMENT_READ', 'NOTIF_BROADCAST_GLOBAL', 'NOTIF_BROADCAST_DEPT',
    'NOTIF_READ', 'AUDIT_READ', 'AI_INSIGHTS_READ'
)
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- 3.3 HOD (Head of Department): Departmental administration, approvals, and scheduling
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 3, `id` FROM `permissions`
WHERE `code` IN (
    'DEPT_READ', 'COURSE_READ', 'CALENDAR_READ',
    'STUDENT_CREATE', 'STUDENT_READ', 'STUDENT_UPDATE', 'STUDENT_PROMOTED_SIGN', 'STUDENT_ENROLLMENT_READ',
    'FACULTY_READ', 'FACULTY_ALLOCATION_MANAGE', 'FACULTY_ALLOCATION_READ',
    'SUBJECT_READ', 'TIMETABLE_CREATE', 'TIMETABLE_READ',
    'ATTENDANCE_SLOT_RESERVE', 'ATTENDANCE_READ', 'ATTENDANCE_AUDIT',
    'EXAM_READ', 'EXAM_SCHEDULE_MANAGE', 'MARKS_READ', 'MARKS_UPDATE',
    'ASSIGNMENT_READ', 'DOCUMENT_VERIFY', 'DOCUMENT_READ',
    'NOTIF_BROADCAST_DEPT', 'NOTIF_READ', 'AI_INSIGHTS_READ'
)
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- 3.4 FACULTY: Teaching, attendance roll-calls, marks entry, and assignment grading
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions`
WHERE `code` IN (
    'COURSE_READ', 'CALENDAR_READ', 'STUDENT_READ', 'FACULTY_READ', 'FACULTY_ALLOCATION_READ',
    'SUBJECT_READ', 'TIMETABLE_READ',
    'ATTENDANCE_SLOT_RESERVE', 'ATTENDANCE_RECORD_CREATE', 'ATTENDANCE_RECORD_UPDATE', 'ATTENDANCE_READ',
    'EXAM_READ', 'MARKS_ENTRY', 'MARKS_UPDATE', 'MARKS_READ',
    'ASSIGNMENT_CREATE', 'ASSIGNMENT_READ', 'ASSIGNMENT_GRADE',
    'LIBRARY_BOOK_READ', 'NOTIF_BROADCAST_DEPT', 'NOTIF_READ', 'AI_INSIGHTS_READ'
)
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- 3.5 STUDENT: Personal academics, coursework submission, and AI mentorship
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 5, `id` FROM `permissions`
WHERE `code` IN (
    'STUDENT_READ', 'STUDENT_ENROLLMENT_READ', 'SUBJECT_READ', 'TIMETABLE_READ',
    'ATTENDANCE_READ', 'EXAM_READ', 'MARKS_READ',
    'ASSIGNMENT_READ', 'ASSIGNMENT_SUBMIT',
    'FEE_READ', 'LIBRARY_BOOK_READ', 'DOCUMENT_UPLOAD', 'DOCUMENT_READ',
    'NOTIF_READ', 'AI_CHAT_ACCESS', 'AI_STUDY_PLAN_GENERATE'
)
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- 3.6 PARENT: Ward academic performance and fee settlement
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 6, `id` FROM `permissions`
WHERE `code` IN (
    'STUDENT_READ', 'TIMETABLE_READ', 'ATTENDANCE_READ', 'EXAM_READ',
    'MARKS_READ', 'FEE_READ', 'FEE_PAYMENT_COLLECT', 'NOTIF_READ'
)
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- ------------------------------------------------------------------------------
-- 4. Initial Master System Administrator Account (Secure Bootstrap)
-- SECURITY POLICY: No static or default password is hardcoded.
-- The account is provisioned in 'PENDING_VERIFICATION' status with a non-viable
-- password hash prefix ('!LOCKED_BOOTSTRAP_ACCOUNT*').
-- A secure one-time initialization script or CLI setup tool must be executed
-- by the institutional administrator to generate initial credentials and activate
-- the account with mandatory password change on first authentication.
-- ------------------------------------------------------------------------------
INSERT INTO `users` (
    `id`, `role_id`, `email`, `password_hash`, `first_name`, `last_name`,
    `phone_number`, `status`, `failed_login_attempts`, `locked_until`, `last_login_at`
) VALUES (
    1,
    1,
    'admin@institution.edu',
    '!LOCKED_BOOTSTRAP_ACCOUNT_INITIAL_SETUP_REQUIRED!',
    'System',
    'Administrator',
    '+91-9876543210',
    'PENDING_VERIFICATION',
    0,
    NULL,
    NULL
)
ON DUPLICATE KEY UPDATE
    `email` = VALUES(`email`),
    `first_name` = VALUES(`first_name`),
    `last_name` = VALUES(`last_name`);

