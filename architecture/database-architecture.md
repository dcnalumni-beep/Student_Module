> [!WARNING]
> ## SUPERSEDED DOCUMENT — DO NOT USE FOR IMPLEMENTATION
> This document has been **SUPERSEDED** by the authoritative, audited specification:
> **[`database-architecture-final.md`](file:///d:/STUDENT_MODULE/architecture/database-architecture-final.md)**
> Any discrepancies between this document and `database-architecture-final.md` must be resolved in favor of `database-architecture-final.md`.

# Student Module – AI-Powered Student Management System
## Document 4: Relational Database Architecture & Data Dictionary (Final Consistency-Audited Architecture)

---

### 1. Database Architecture & Design Standards

The **Student Module** database (`studentmodule_db`) is architected on **MySQL Community Server (InnoDB Engine)** conforming strictly to **Third Normal Form (3NF)** with explicit foreign key constraints, declarative cascade rules, soft-deletion policies, deterministic concurrency locking, and comprehensive B-tree indexing.

#### 1.1 Core Database Conventions
- **Official Database Name:** `studentmodule_db`
- **Official System Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**).
- **Engine:** `ENGINE = InnoDB` (mandatory for ACID transaction guarantees, row-level concurrency locking, and foreign key referential integrity).
- **Charset & Collation:** `CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci` (guaranteeing complete support for accented personal names, multi-byte international scripts, and UTF-8 characters).
- **Naming Conventions:**
  - Table names: `snake_case`, pluralized (e.g., `students`, `attendance_records`, `student_semester_enrollments`).
  - Column names: `snake_case`, singular (e.g., `first_name`, `registration_number`, `created_at`).
  - Primary keys: `id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY` for high-volume transactional tables, or `id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY` for lookup/structural entities.
  - Foreign keys: `<singular_referenced_table>_id` (e.g., `department_id`, `student_id`).
  - Timestamps: `created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP` and `updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`.

#### 1.2 Historical Data Protection & Deletion Strategy
Educational institutions are legally and administratively obligated to maintain immutable academic transcripts, attendance ledgers, examination scores, and financial audit trails.
- **Physical Deletion Prohibition (Hard Delete):** Hard `DELETE` operations are strictly forbidden on transactional student, faculty, academic, and financial records. Destructive `ON DELETE CASCADE` rules on master entities have been replaced with `ON DELETE RESTRICT`.
- **Logical Deletion (Soft Delete):** Entities supporting lifecycle deactivation incorporate `deleted_at TIMESTAMP NULL DEFAULT NULL`. Application queries filter with `WHERE deleted_at IS NULL`.
- **Cascade Containment:** Cascades are restricted strictly to child details that have zero independent meaning outside their parent (e.g., removing a draft timetable removes its unapproved `timetable_slots`; removing a role assignment removes `role_permissions`).

---

### 2. Comprehensive Data Dictionary (All 41 Tables)

---

#### 2.1 Identity, Access Control & Security

##### 1. `roles`
Stores definitive institutional system roles.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `code` (VARCHAR(30), NOT NULL, UNIQUE) - e.g., `'SUPER_ADMIN'`, `'PRINCIPAL'`, `'HOD'`, `'FACULTY'`, `'STUDENT'`, `'PARENT'`
- `name` (VARCHAR(100), NOT NULL) - Display name, e.g., `'Head of Department'`
- `description` (VARCHAR(255), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_roles_code (code)`

##### 2. `permissions`
Granular authorization capabilities.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `module` (VARCHAR(50), NOT NULL) - e.g., `'STUDENT'`, `'ATTENDANCE'`, `'MARKS'`, `'FEES'`
- `action` (VARCHAR(50), NOT NULL) - e.g., `'CREATE'`, `'READ'`, `'UPDATE'`, `'DELETE'`, `'EXPORT'`
- `code` (VARCHAR(100), NOT NULL, UNIQUE) - e.g., `'ATTENDANCE_CREATE'`, `'MARKS_UPDATE'`
- `description` (VARCHAR(255), NULL)
- **Indexes:** `UNIQUE INDEX uq_permissions_code (code)`, `INDEX idx_permissions_module (module)`

##### 3. `role_permissions`
Many-to-Many junction table assigning permissions to roles.
- `role_id` (INT UNSIGNED, NOT NULL, FK -> `roles(id)` ON DELETE CASCADE)
- `permission_id` (INT UNSIGNED, NOT NULL, FK -> `permissions(id)` ON DELETE CASCADE)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Keys:** `PRIMARY KEY (role_id, permission_id)`

##### 4. `users`
Master credential and identity registry for all institutional personas.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `role_id` (INT UNSIGNED, NOT NULL, FK -> `roles(id)` ON DELETE RESTRICT)
- `email` (VARCHAR(150), NOT NULL, UNIQUE) - Institutional login email
- `password_hash` (VARCHAR(255), NOT NULL) - bcrypt hash (cost factor 12)
- `first_name` (VARCHAR(100), NOT NULL)
- `last_name` (VARCHAR(100), NOT NULL)
- `phone_number` (VARCHAR(20), NULL)
- `status` (ENUM('ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'), DEFAULT 'ACTIVE', NOT NULL)
- `failed_login_attempts` (TINYINT UNSIGNED, DEFAULT 0, NOT NULL)
- `locked_until` (TIMESTAMP, NULL)
- `last_login_at` (TIMESTAMP, NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_users_email (email)`, `INDEX idx_users_role_status (role_id, status)`

##### 5. `user_sessions`
Server-side session store (managed via `express-mysql-session`) with explicit relational user linkage.
- `session_id` (VARCHAR(128), PK)
- `user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE CASCADE) - Relational reference to authenticated user; enables instantaneous administrative session inspection and revocation
- `expires` (INT UNSIGNED, NOT NULL)
- `data` (MEDIUMTEXT, NOT NULL) - Serialized JSON containing user ID, role, and authorization metadata
- **Indexes:** `INDEX idx_sessions_expires (expires)`, `INDEX idx_sessions_user (user_id)`

---

#### 2.2 Institutional Structure & Academic Hierarchy

##### 6. `departments`
Academic departments (e.g., Computer Science and Engineering, Mechanical Engineering).
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `code` (VARCHAR(20), NOT NULL, UNIQUE) - e.g., `'CSE'`, `'MECH'`, `'ECE'`
- `name` (VARCHAR(150), NOT NULL)
- `hod_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `status` (ENUM('ACTIVE', 'INACTIVE'), DEFAULT 'ACTIVE', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_departments_code (code)`, `INDEX idx_departments_hod (hod_user_id)`

##### 7. `courses`
Degree programs offered by departments (e.g., B.Tech Computer Science, MCA).
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `department_id` (INT UNSIGNED, NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT)
- `code` (VARCHAR(20), NOT NULL, UNIQUE) - e.g., `'BTECH_CSE'`, `'MCA'`
- `name` (VARCHAR(150), NOT NULL)
- `duration_years` (TINYINT UNSIGNED, NOT NULL) - e.g., 4, 3, 2
- `total_semesters` (TINYINT UNSIGNED, NOT NULL) - e.g., 8, 6, 4
- `degree_level` (ENUM('UNDERGRADUATE', 'POSTGRADUATE', 'DIPLOMA'), NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_courses_code (code)`
  - `INDEX idx_courses_dept (department_id)`
  - `UNIQUE INDEX uq_courses_id_dept (id, department_id)` -- Supports composite FK validation

##### 8. `academic_years`
Institutional operational calendar years.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `code` (VARCHAR(20), NOT NULL, UNIQUE) - e.g., `'2025-2026'`, `'2026-2027'`
- `start_date` (DATE, NOT NULL)
- `end_date` (DATE, NOT NULL)
- `is_current` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_academic_years_code (code)`, `INDEX idx_academic_years_current (is_current)`

##### 9. `semesters`
Operational semester terms within academic years.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `course_id` (INT UNSIGNED, NOT NULL, FK -> `courses(id)` ON DELETE RESTRICT)
- `semester_number` (TINYINT UNSIGNED, NOT NULL) - e.g., 1 to 8
- `type` (ENUM('ODD', 'EVEN'), NOT NULL)
- `start_date` (DATE, NOT NULL)
- `end_date` (DATE, NOT NULL)
- `status` (ENUM('UPCOMING', 'ACTIVE', 'COMPLETED'), DEFAULT 'UPCOMING', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_semester_term (academic_year_id, course_id, semester_number)`
  - `INDEX idx_semesters_status (status)`
  - `UNIQUE INDEX uq_semesters_id_course (id, course_id)` -- Supports composite FK validation

##### 10. `batches`
Student admission cohorts.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `course_id` (INT UNSIGNED, NOT NULL, FK -> `courses(id)` ON DELETE RESTRICT)
- `name` (VARCHAR(50), NOT NULL) - e.g., `'Batch 2024-2028'`
- `admission_year` (YEAR, NOT NULL)
- `graduation_year` (YEAR, NOT NULL)
- `current_semester_id` (INT UNSIGNED, NULL, FK -> `semesters(id)` ON DELETE SET NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_batches_course_year (course_id, admission_year)`
  - `UNIQUE INDEX uq_batches_id_course (id, course_id)` -- Supports composite FK validation

##### 11. `sections`
Class subdivisions for lectures, labs, and cohorts.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `batch_id` (INT UNSIGNED, NOT NULL, FK -> `batches(id)` ON DELETE RESTRICT)
- `name` (VARCHAR(20), NOT NULL) - e.g., `'Section A'`, `'Section B'`
- `capacity` (SMALLINT UNSIGNED, DEFAULT 60, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_sections_batch_name (batch_id, name)`
  - `UNIQUE INDEX uq_sections_id_batch (id, batch_id)` -- Supports composite FK validation

---

#### 2.3 Student, Faculty & Parent Subsystems

##### 12. `students`
Authoritative master student demographic and admission record.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NOT NULL, UNIQUE, FK -> `users(id)` ON DELETE RESTRICT)
- `department_id` (INT UNSIGNED, NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT)
- `course_id` (INT UNSIGNED, NOT NULL, FK -> `courses(id)` ON DELETE RESTRICT)
- `batch_id` (INT UNSIGNED, NOT NULL, FK -> `batches(id)` ON DELETE RESTRICT)
- `registration_number` (VARCHAR(50), NOT NULL, UNIQUE) - Permanent institutional ID (e.g., `'REG-2024-001'`)
- `admission_date` (DATE, NOT NULL)
- `date_of_birth` (DATE, NOT NULL)
- `gender` (ENUM('MALE', 'FEMALE', 'OTHER'), NOT NULL)
- `blood_group` (VARCHAR(5), NULL)
- `primary_contact_phone` (VARCHAR(20), NOT NULL)
- `personal_email` (VARCHAR(150), NULL)
- `current_address` (TEXT, NOT NULL)
- `permanent_address` (TEXT, NOT NULL)
- `admission_status` (ENUM('ENROLLED', 'PROMOTED', 'DETAINED', 'DISCONTINUED', 'ALUMNI', 'SUSPENDED'), DEFAULT 'ENROLLED', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_students_reg_no (registration_number)`
  - `INDEX idx_students_dept_batch (department_id, batch_id)`
  - `UNIQUE INDEX uq_students_id_course (id, course_id)`

##### 13. `student_semester_enrollments`
Tracks student progression across semesters, academic years, sections, and roll numbers. Supports repeat semester attempts (detentions/backlogs) and enforces a single current active semester in MySQL.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `roll_number` (VARCHAR(30), NOT NULL) - Section-specific roll number for this term (e.g., `'CS24A-01'`)
- `attempt_number` (TINYINT UNSIGNED, DEFAULT 1, NOT NULL) - Distinguishes 1st regular attempt from repeat/detained attempts
- `enrollment_status` (ENUM('ENROLLED', 'PROMOTED', 'DETAINED', 'COMPLETED', 'DROPPED', 'ON_LEAVE'), DEFAULT 'ENROLLED', NOT NULL)
- `is_current` (BOOLEAN, DEFAULT TRUE, NOT NULL) - True only for the student's active ongoing semester
- `current_student_id` (BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN is_current = TRUE THEN student_id ELSE NULL END) STORED) - Virtual generated column enabling database-level enforcement of single active enrollment in MySQL
- `promoted_at` (TIMESTAMP, NULL)
- `promoted_by_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL) - Captures mandatory manual HOD sign-off
- `remarks` (VARCHAR(255), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_student_semester_attempt (student_id, semester_id, attempt_number)` -- Enables repeating semesters while maintaining attempt history
  - `UNIQUE INDEX uq_single_current_enrollment (current_student_id)` -- Guaranteed single active enrollment per student in MySQL
  - `UNIQUE INDEX uq_section_term_roll (section_id, semester_id, roll_number)` -- Prevents duplicate roll number in same section/term
  - `INDEX idx_enrollment_current (student_id, is_current)`
  - `INDEX idx_enrollment_section (section_id, semester_id)`

##### 14. `faculty`
Institutional faculty credentials, designations, and employment tracking.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NOT NULL, UNIQUE, FK -> `users(id)` ON DELETE RESTRICT)
- `employee_id` (VARCHAR(50), NOT NULL, UNIQUE) - Permanent Staff ID (e.g., `'EMP-CS-012'`)
- `designation` (VARCHAR(100), NOT NULL) - e.g., `'Assistant Professor'`, `'Associate Professor'`
- `qualification` (VARCHAR(150), NOT NULL) - e.g., `'Ph.D in Computer Science'`
- `joining_date` (DATE, NOT NULL)
- `specialization` (VARCHAR(200), NULL)
- `employment_type` (ENUM('PERMANENT', 'CONTRACT', 'VISITING'), DEFAULT 'PERMANENT', NOT NULL)
- `status` (ENUM('ACTIVE', 'ON_LEAVE', 'RELIEVED'), DEFAULT 'ACTIVE', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_faculty_emp_id (employee_id)`, `INDEX idx_faculty_status (status)`

##### 15. `faculty_department_allocations`
Tracks primary and secondary cross-departmental faculty postings.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `faculty_id` (BIGINT UNSIGNED, NOT NULL, FK -> `faculty(id)` ON DELETE RESTRICT)
- `department_id` (INT UNSIGNED, NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT)
- `is_primary` (BOOLEAN, DEFAULT TRUE, NOT NULL)
- `assigned_date` (DATE, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_faculty_dept (faculty_id, department_id)`

##### 16. `parents`
Parent and legal guardian profile registry.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NULL, UNIQUE, FK -> `users(id)` ON DELETE SET NULL) - Provisioned on demand upon guardian portal request
- `first_name` (VARCHAR(100), NOT NULL)
- `last_name` (VARCHAR(100), NOT NULL)
- `phone_number` (VARCHAR(20), NOT NULL)
- `email` (VARCHAR(150), NULL)
- `occupation` (VARCHAR(100), NULL)
- `annual_income` (DECIMAL(12,2), NULL)
- `residential_address` (TEXT, NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `INDEX idx_parents_phone (phone_number)`
  - `INDEX idx_parents_email (email)`

##### 17. `student_parent_relations`
M:N relationship linking students to one or more parents/guardians with authorization scopes.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `parent_id` (BIGINT UNSIGNED, NOT NULL, FK -> `parents(id)` ON DELETE RESTRICT)
- `relationship_type` (ENUM('FATHER', 'MOTHER', 'LEGAL_GUARDIAN', 'FOSTER_PARENT', 'OTHER'), NOT NULL)
- `is_primary_contact` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `can_access_portal` (BOOLEAN, DEFAULT TRUE, NOT NULL)
- `emergency_priority` (TINYINT UNSIGNED, DEFAULT 1, NOT NULL) - e.g., Priority 1, Priority 2
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_student_parent (student_id, parent_id)`
  - `INDEX idx_student_primary_contact (student_id, is_primary_contact)`

---

#### 2.4 Curriculum, Subjects, Allocations & Timetables

##### 18. `subjects`
Curriculum course units/subjects.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `department_id` (INT UNSIGNED, NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT)
- `course_id` (INT UNSIGNED, NOT NULL, FK -> `courses(id)` ON DELETE RESTRICT)
- `code` (VARCHAR(30), NOT NULL, UNIQUE) - e.g., `'CS401'`
- `name` (VARCHAR(150), NOT NULL) - e.g., `'Database Management Systems'`
- `semester_number` (TINYINT UNSIGNED, NOT NULL)
- `credits` (DECIMAL(3,1), NOT NULL) - e.g., `4.0`, `3.0`
- `type` (ENUM('THEORY', 'LABORATORY', 'ELECTIVE', 'PROJECT'), NOT NULL)
- `max_internal_marks` (SMALLINT UNSIGNED, DEFAULT 40, NOT NULL)
- `max_external_marks` (SMALLINT UNSIGNED, DEFAULT 60, NOT NULL)
- `syllabus_summary` (TEXT, NULL) - High-level unit topics (used by AI RAG)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_subjects_code (code)`, `INDEX idx_subjects_course_sem (course_id, semester_number)`

##### 19. `faculty_subject_allocations`
Assigns teachers to subjects and sections for an active semester.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `faculty_id` (BIGINT UNSIGNED, NOT NULL, FK -> `faculty(id)` ON DELETE RESTRICT)
- `subject_id` (INT UNSIGNED, NOT NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `is_coordinator` (BOOLEAN, DEFAULT FALSE, NOT NULL) - Marks subject course coordinator
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_faculty_sub_sec (faculty_id, subject_id, semester_id, section_id)`
  - `INDEX idx_fsa_section_semester (section_id, semester_id)`

##### 20. `timetables`
Timetable master header supporting versioning, status lifecycle, and historical retention.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `version_code` (VARCHAR(20), DEFAULT 'v1.0', NOT NULL) - e.g., `'v1.0'`, `'v1.1'`
- `effective_from` (DATE, NOT NULL)
- `effective_to` (DATE, NULL) - NULL indicates currently active version; set when superseded
- `status` (ENUM('DRAFT', 'ACTIVE', 'SUPERSEDED', 'ARCHIVED'), DEFAULT 'DRAFT', NOT NULL)
- `created_by_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `approved_by_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `INDEX idx_timetables_active (section_id, semester_id, status)`
  - `INDEX idx_timetables_effective (effective_from, effective_to)`

##### 21. `timetable_slots`
Individual period slots within a weekly schedule version.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `timetable_id` (BIGINT UNSIGNED, NOT NULL, FK -> `timetables(id)` ON DELETE CASCADE)
- `faculty_subject_allocation_id` (BIGINT UNSIGNED, NULL, FK -> `faculty_subject_allocations(id)` ON DELETE RESTRICT)
- `subject_id` (INT UNSIGNED, NOT NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `faculty_id` (BIGINT UNSIGNED, NOT NULL, FK -> `faculty(id)` ON DELETE RESTRICT)
- `day_of_week` (ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'), NOT NULL)
- `start_time` (TIME, NOT NULL)
- `end_time` (TIME, NOT NULL)
- `room_number` (VARCHAR(50), NOT NULL)
- **Indexes:** 
  - `INDEX idx_slots_timetable (timetable_id)`
  - `INDEX idx_slots_faculty_conflict (faculty_id, day_of_week, start_time, end_time)`
  - `INDEX idx_slots_room_conflict (room_number, day_of_week, start_time, end_time)`

---

#### 2.5 Attendance Subsystem (Section & Subgroup Conflict Resolution)

##### 22. `attendance_sessions`
Authoritative roll-call sessions. Explicitly associates academic year and semester for all session types. Enforces collision-free whole-section sessions while supporting legitimate parallel non-overlapping laboratory batches and elective cohorts.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT) - Explicit academic year association
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT) - Explicit semester association
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `faculty_subject_allocation_id` (BIGINT UNSIGNED, NULL, FK -> `faculty_subject_allocations(id)` ON DELETE RESTRICT) - Mandatory for `SUBJECT_PERIOD`, NULL for `DAILY_HOMEROOM`
- `subject_id` (INT UNSIGNED, NULL, FK -> `subjects(id)` ON DELETE RESTRICT) - Mandatory for `SUBJECT_PERIOD`, NULL for `DAILY_HOMEROOM`
- `faculty_id` (BIGINT UNSIGNED, NOT NULL, FK -> `faculty(id)` ON DELETE RESTRICT)
- `timetable_slot_id` (BIGINT UNSIGNED, NULL, FK -> `timetable_slots(id)` ON DELETE SET NULL)
- `session_date` (DATE, NOT NULL)
- `slot_number` (TINYINT UNSIGNED, NOT NULL DEFAULT 1) - Period number (1 to 8) for Subject sessions; Slot index (1 for Full-Day, or 1=Morning/2=Afternoon) for Homeroom
- `session_type` (ENUM('SUBJECT_PERIOD', 'DAILY_HOMEROOM'), DEFAULT 'SUBJECT_PERIOD', NOT NULL)
- `sub_group` (VARCHAR(20), NOT NULL DEFAULT 'ALL') - `'ALL'` for standard whole-section classes; `'BATCH_1'`, `'BATCH_2'`, etc., for split laboratory or parallel elective cohorts
- `topic_covered` (VARCHAR(255), NULL)
- `marked_by_user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE RESTRICT)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_attendance_session (section_id, semester_id, session_date, slot_number, session_type, sub_group)`
  - `INDEX idx_attendance_fsa_date (faculty_subject_allocation_id, session_date)`
  - `INDEX idx_attendance_date_sec (section_id, session_date)`
  - `INDEX idx_attendance_sem_sec (semester_id, section_id)`

##### Detailed Subgroup Conflict Architecture:
To prevent an `ALL` (whole-section) session from coexisting with ANY subgroup (`BATCH_1`, `BATCH_2`) on the same slot, while allowing non-overlapping subgroups to coexist:
1. **Database Constraint & Trigger Layer:**
   A MySQL `BEFORE INSERT` and `BEFORE UPDATE` trigger on `attendance_sessions` enforces mutual exclusion:
   ```sql
   DELIMITER //
   CREATE TRIGGER trg_check_attendance_session_conflict
   BEFORE INSERT ON attendance_sessions
   FOR EACH ROW
   BEGIN
       -- Condition 1: If inserting an 'ALL' session, NO session of any subgroup may exist for that slot:
       IF NEW.sub_group = 'ALL' THEN
           IF EXISTS (
               SELECT 1 FROM attendance_sessions
               WHERE section_id = NEW.section_id
                 AND semester_id = NEW.semester_id
                 AND session_date = NEW.session_date
                 AND slot_number = NEW.slot_number
                 AND session_type = NEW.session_type
           ) THEN
               SIGNAL SQLSTATE '45000'
               SET MESSAGE_TEXT = 'Conflict: An attendance session or subgroup already exists for this section, date, and slot.';
           END IF;
       -- Condition 2: If inserting a subgroup (e.g. 'BATCH_1'), NO 'ALL' session may exist for that slot:
       ELSE
           IF EXISTS (
               SELECT 1 FROM attendance_sessions
               WHERE section_id = NEW.section_id
                 AND semester_id = NEW.semester_id
                 AND session_date = NEW.session_date
                 AND slot_number = NEW.slot_number
                 AND session_type = NEW.session_type
                 AND sub_group = 'ALL'
           ) THEN
               SIGNAL SQLSTATE '45000'
               SET MESSAGE_TEXT = 'Conflict: A whole-section (ALL) session is already scheduled for this section, date, and slot.';
           END IF;
       END IF;
   END //
   DELIMITER ;
   ```
2. **Application Service Layer (`AttendanceService`):**
   - *Subgroup Membership Validation:* For laboratory batches (`BATCH_1`, `BATCH_2`), student subgroup membership is defined by either section roll-number ranges (e.g. Roll 1-30 = Batch 1, Roll 31-60 = Batch 2) or elective allocation lists.
   - *Cross-Session Student Collision Check:* When a roster is submitted for a parallel subgroup, the service verifies inside the transaction that no student in the roster is already marked in another session on the same `session_date` and `slot_number`. A student cannot be present in two simultaneous classes.

##### 23. `attendance_records`
Individual student presence status within an attendance session.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `session_id` (BIGINT UNSIGNED, NOT NULL, FK -> `attendance_sessions(id)` ON DELETE RESTRICT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `status` (ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED'), NOT NULL)
- `remarks` (VARCHAR(150), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_attendance_student_session (session_id, student_id)` -- Guarantees no duplicate mark per session
  - `INDEX idx_attendance_student_status (student_id, status)`

---

#### 2.6 Examinations, Schedules & Marks Management

##### 24. `examinations`
Institutional assessment series (e.g., Continuous Assessment Test 1, Semester Final Exam).
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `name` (VARCHAR(150), NOT NULL) - e.g., `'Continuous Assessment Test 1 (CAT-1)'`
- `type` (ENUM('INTERNAL_1', 'INTERNAL_2', 'SEMESTER_FINAL', 'LAB_PRACTICAL'), NOT NULL)
- `start_date` (DATE, NOT NULL)
- `end_date` (DATE, NOT NULL)
- `status` (ENUM('SCHEDULED', 'IN_PROGRESS', 'EVALUATION', 'PUBLISHED', 'ARCHIVED'), DEFAULT 'SCHEDULED', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_exams_sem_status (semester_id, status)`

##### 25. `examination_schedules`
Subject-specific examination slots within an examination series.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `examination_id` (INT UNSIGNED, NOT NULL, FK -> `examinations(id)` ON DELETE RESTRICT)
- `subject_id` (INT UNSIGNED, NOT NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `exam_date` (DATE, NOT NULL)
- `start_time` (TIME, NOT NULL)
- `end_time` (TIME, NOT NULL)
- `max_marks` (DECIMAL(5,2), NOT NULL) - e.g., 50.00, 100.00
- `passing_marks` (DECIMAL(5,2), NOT NULL) - e.g., 20.00, 40.00
- **Indexes:** `UNIQUE INDEX uq_exam_subject (examination_id, subject_id)`

##### 26. `marks`
Official student scores captured per examination subject schedule.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `examination_schedule_id` (BIGINT UNSIGNED, NOT NULL, FK -> `examination_schedules(id)` ON DELETE RESTRICT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `marks_obtained` (DECIMAL(5,2), NULL) - NULL if absent
- `is_absent` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `grade_letter` (VARCHAR(5), NULL) - e.g., `'O'`, `'A+'`, `'A'`, `'B'`, `'F'`
- `grade_point` (DECIMAL(3,1), NULL) - e.g., `10.0`, `9.0`, `0.0`
- `evaluator_faculty_id` (BIGINT UNSIGNED, NULL, FK -> `faculty(id)` ON DELETE SET NULL)
- `remarks` (VARCHAR(200), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_marks_student_exam (examination_schedule_id, student_id)`
  - `INDEX idx_marks_student_score (student_id, grade_letter)`

---

#### 2.7 Coursework, Assignments & Submissions

##### 27. `assignments`
Coursework published by faculty.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `subject_id` (INT UNSIGNED, NOT NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `faculty_id` (BIGINT UNSIGNED, NOT NULL, FK -> `faculty(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `title` (VARCHAR(200), NOT NULL)
- `description` (TEXT, NOT NULL)
- `max_marks` (SMALLINT UNSIGNED, NOT NULL)
- `due_date` (DATETIME, NOT NULL)
- `attachment_path` (VARCHAR(255), NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_assignments_sub_sec (subject_id, section_id, due_date)`

##### 28. `submissions`
Digital student coursework submissions.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `assignment_id` (BIGINT UNSIGNED, NOT NULL, FK -> `assignments(id)` ON DELETE RESTRICT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `submission_date` (DATETIME, NOT NULL)
- `file_path` (VARCHAR(255), NOT NULL)
- `file_name` (VARCHAR(150), NOT NULL)
- `marks_awarded` (DECIMAL(5,2), NULL)
- `feedback` (TEXT, NULL)
- `status` (ENUM('SUBMITTED', 'LATE', 'EVALUATED'), DEFAULT 'SUBMITTED', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_submissions_student_assignment (assignment_id, student_id)`

---

#### 2.8 Fee Management & Multi-Term Financial Ledger

##### 29. `fee_structures`
Institutional fee schedule supporting annual, semester-wise, and one-time fees with deterministic uniqueness.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `course_id` (INT UNSIGNED, NOT NULL, FK -> `courses(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NULL, FK -> `semesters(id)` ON DELETE RESTRICT) - NULL for annual or one-time fee structures
- `fee_period_type` (ENUM('ANNUAL', 'SEMESTER_WISE', 'ONE_TIME'), NOT NULL)
- `fee_term_key` (INT UNSIGNED GENERATED ALWAYS AS (COALESCE(semester_id, 0)) STORED) - Stored key normalizing NULL semester_id to 0 for deterministic index uniqueness
- `quota_category` (ENUM('GENERAL', 'MANAGEMENT', 'SCHOLARSHIP', 'GOVERNMENT'), DEFAULT 'GENERAL', NOT NULL)
- `tuition_fee` (DECIMAL(10,2), NOT NULL DEFAULT 0.00)
- `laboratory_fee` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL)
- `library_fee` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL)
- `development_fee` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL)
- `examination_fee` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL)
- `other_charges` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL)
- `total_fee` (DECIMAL(10,2), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_fee_structure_scope (course_id, academic_year_id, fee_term_key, quota_category, fee_period_type)`

##### 30. `student_fee_dues`
Specific fee assessment owed by a student for an academic term.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `fee_structure_id` (INT UNSIGNED, NOT NULL, FK -> `fee_structures(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `gross_amount` (DECIMAL(10,2), NOT NULL)
- `concession_amount` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL)
- `concession_reason` (VARCHAR(255), NULL)
- `net_payable` (DECIMAL(10,2), NOT NULL) - `gross_amount - concession_amount`
- `paid_amount` (DECIMAL(10,2), DEFAULT 0.00, NOT NULL) - Running total of successful installments paid
- `balance_amount` (DECIMAL(10,2), NOT NULL) - `net_payable - paid_amount`
- `due_date` (DATE, NOT NULL)
- `status` (ENUM('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'), DEFAULT 'UNPAID', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `INDEX idx_dues_student_term (student_id, academic_year_id, semester_id)`
  - `INDEX idx_dues_status (status)`

##### 31. `fee_payments`
Transactional ledger of fee payments, refunds, and adjustments with explicit audit lineage.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_fee_due_id` (BIGINT UNSIGNED, NOT NULL, FK -> `student_fee_dues(id)` ON DELETE RESTRICT)
- `parent_payment_id` (BIGINT UNSIGNED, NULL, FK -> `fee_payments(id)` ON DELETE RESTRICT) - References original receipt for refunds or reversals
- `receipt_number` (VARCHAR(50), NOT NULL, UNIQUE) - e.g., `'REC-2026-00452'`
- `transaction_type` (ENUM('PAYMENT', 'REFUND', 'REVERSAL'), DEFAULT 'PAYMENT', NOT NULL)
- `amount` (DECIMAL(10,2), NOT NULL) - Positive financial magnitude
- `payment_date` (DATETIME, NOT NULL)
- `payment_mode` (ENUM('CASH', 'CHEQUE', 'DEMAND_DRAFT', 'ONLINE_TRANSFER', 'UPI', 'CARD'), NOT NULL)
- `transaction_reference` (VARCHAR(100), NULL)
- `received_by_user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE RESTRICT)
- `status` (ENUM('SUCCESS', 'PENDING', 'BOUNCED', 'REFUNDED'), DEFAULT 'SUCCESS', NOT NULL)
- `remarks` (VARCHAR(255), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_payments_receipt (receipt_number)`
  - `INDEX idx_payments_due (student_fee_due_id)`
  - `INDEX idx_payments_parent (parent_payment_id)`

---

#### 2.9 Library Circulation

##### 32. `library_books`
Institutional book inventory catalog.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `isbn` (VARCHAR(20), NOT NULL, UNIQUE)
- `title` (VARCHAR(200), NOT NULL)
- `author` (VARCHAR(150), NOT NULL)
- `publisher` (VARCHAR(150), NULL)
- `edition` (VARCHAR(20), NULL)
- `department_id` (INT UNSIGNED, NULL, FK -> `departments(id)` ON DELETE SET NULL)
- `rack_location` (VARCHAR(50), NULL)
- `total_copies` (SMALLINT UNSIGNED, NOT NULL)
- `available_copies` (SMALLINT UNSIGNED, NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_books_isbn (isbn)`, `INDEX idx_books_title_author (title, author)`

##### 33. `library_transactions`
Book borrowing, return, and overdue fine ledger.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `book_id` (INT UNSIGNED, NOT NULL, FK -> `library_books(id)` ON DELETE RESTRICT)
- `user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE RESTRICT) - Student or Faculty borrower
- `issued_date` (DATE, NOT NULL)
- `due_date` (DATE, NOT NULL)
- `returned_date` (DATE, NULL)
- `fine_amount` (DECIMAL(7,2), DEFAULT 0.00, NOT NULL)
- `status` (ENUM('ISSUED', 'RETURNED', 'OVERDUE', 'LOST'), DEFAULT 'ISSUED', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_library_user_status (user_id, status)`, `INDEX idx_library_due (due_date, status)`

---

#### 2.10 Documents, Notifications & Auditing

##### 34. `student_documents`
Digital archive of student credentials.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `document_type` (ENUM('10TH_MARKSHEET', '12TH_MARKSHEET', 'TRANSFER_CERTIFICATE', 'AADHAAR_ID', 'COMMUNITY_CERTIFICATE', 'PHOTO'), NOT NULL)
- `file_path` (VARCHAR(255), NOT NULL)
- `file_name` (VARCHAR(150), NOT NULL)
- `mime_type` (VARCHAR(50), NOT NULL)
- `verification_status` (ENUM('PENDING', 'VERIFIED', 'REJECTED'), DEFAULT 'PENDING', NOT NULL)
- `verified_by_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_docs_student_type (student_id, document_type)`

##### 35. `notifications`
Institutional broadcasts, alerts, and system warnings.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `sender_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `title` (VARCHAR(200), NOT NULL)
- `message` (TEXT, NOT NULL)
- `type` (ENUM('ACADEMIC_ALERT', 'EXAM_NOTICE', 'ATTENDANCE_SHORTAGE', 'FEE_REMINDER', 'GENERAL_ANNOUNCEMENT'), NOT NULL)
- `priority` (ENUM('LOW', 'NORMAL', 'URGENT'), DEFAULT 'NORMAL', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_notifications_type (type, priority)`

##### 36. `notification_recipients`
Target recipient junction table tracking delivery and read status.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `notification_id` (BIGINT UNSIGNED, NOT NULL, FK -> `notifications(id)` ON DELETE CASCADE)
- `recipient_user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE CASCADE)
- `is_read` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `read_at` (TIMESTAMP, NULL)
- **Indexes:** 
  - `UNIQUE INDEX uq_notif_recipient (notification_id, recipient_user_id)`
  - `INDEX idx_user_unread (recipient_user_id, is_read)`

##### 37. `audit_logs`
Immutable compliance and security ledger.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `action` (VARCHAR(50), NOT NULL) - e.g., `'STUDENT_CREATED'`, `'MARKS_UPDATED'`, `'FEE_COLLECTED'`
- `entity_type` (VARCHAR(50), NOT NULL) - e.g., `'students'`, `'marks'`, `'fee_payments'`
- `entity_id` (BIGINT UNSIGNED, NULL)
- `ip_address` (VARCHAR(45), NOT NULL)
- `user_agent` (VARCHAR(255), NULL)
- `changes` (JSON, NULL) - Serialized diff `{ old_value: ..., new_value: ... }`
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `INDEX idx_audit_user (user_id)`
  - `INDEX idx_audit_entity (entity_type, entity_id)`
  - `INDEX idx_audit_created (created_at)`

---

#### 2.11 AI Subsystem Tables

##### 38. `ai_chat_sessions`
Student conversation threads with the AI Assistant.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `title` (VARCHAR(150), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_ai_chat_student (student_id)`

##### 39. `ai_chat_messages`
Individual conversational turns.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `session_id` (BIGINT UNSIGNED, NOT NULL, FK -> `ai_chat_sessions(id)` ON DELETE CASCADE)
- `sender_type` (ENUM('USER', 'ASSISTANT', 'SYSTEM'), NOT NULL)
- `message_text` (TEXT, NOT NULL)
- `tokens_used` (INT UNSIGNED, DEFAULT 0, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_ai_messages_session (session_id)`

##### 40. `ai_study_plans`
Personalized revision schedules generated for students.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `examination_id` (INT UNSIGNED, NOT NULL, FK -> `examinations(id)` ON DELETE RESTRICT)
- `title` (VARCHAR(150), NOT NULL)
- `daily_study_hours` (DECIMAL(3,1), NOT NULL)
- `plan_data` (JSON, NOT NULL) - Structured calendar mapping dates to subject topics
- `status` (ENUM('ACTIVE', 'ARCHIVED', 'COMPLETED'), DEFAULT 'ACTIVE', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_study_plans_student (student_id, examination_id)`

##### 41. `ai_performance_insights`
Deterministic risk scores and AI explainability notes for student performance.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `subject_id` (INT UNSIGNED, NOT NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `risk_level` (ENUM('LOW', 'MODERATE', 'HIGH', 'CRITICAL'), NOT NULL)
- `attendance_percentage` (DECIMAL(5,2), NOT NULL)
- `average_internal_marks` (DECIMAL(5,2), NOT NULL)
- `recommendation_text` (TEXT, NOT NULL)
- `generated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_insights_risk (risk_level, student_id)`

---

### 3. Financial Ledger Consistency, SQL Arithmetic & Safeguards

#### 3.1 Correct SQL Arithmetic & Single-Evaluation Update
In MySQL, assignment clauses in an `UPDATE` statement are evaluated left-to-right. Referencing an already-updated column in a subsequent expression reads the newly updated value. To avoid arithmetic errors, `new_paid_amount` is calculated exactly once and reused consistently.

##### Status Assignment Rules:
The fee due status is assigned deterministically based on four exhaustive conditions:
1. **`PAID`**: `balance_amount <= 0.00` (Due is fully settled).
2. **`OVERDUE`**: `balance_amount > 0.00 AND due_date < CURRENT_DATE` (Outstanding balance past the deadline).
3. **`PARTIALLY_PAID`**: `paid_amount > 0.00 AND balance_amount > 0.00 AND due_date >= CURRENT_DATE` (Partial payment made, deadline has not passed).
4. **`UNPAID`**: `paid_amount = 0.00 AND balance_amount > 0.00 AND due_date >= CURRENT_DATE` (Zero payments made, deadline has not passed).

##### Overpayment Policy:
The payment amount cannot exceed the outstanding balance (`payment_amount <= balance_amount`). Attempting to pay more than `balance_amount` is rejected with an exception unless an explicitly approved advance credit concession exists.

##### Standard Payment Collection Sequence (Service Layer + MySQL):
```sql
START TRANSACTION;

-- 1. Read current state with exclusive row lock:
SELECT id, net_payable, paid_amount, balance_amount, due_date, status 
FROM student_fee_dues 
WHERE id = ? FOR UPDATE;

-- Application validates:
-- if (payment_amount <= 0.00) ROLLBACK & throw InvalidPaymentAmount;
-- if (payment_amount > balance_amount) ROLLBACK & throw OverpaymentNotAllowed;
-- SET @new_paid := paid_amount + payment_amount;
-- SET @new_balance := net_payable - @new_paid;

-- 2. Insert immutable payment record:
INSERT INTO fee_payments (
    student_fee_due_id, parent_payment_id, receipt_number, 
    transaction_type, amount, payment_date, payment_mode, 
    transaction_reference, received_by_user_id, status, remarks
) VALUES (
    ?, NULL, ?, 
    'PAYMENT', ?, NOW(), ?, 
    ?, ?, 'SUCCESS', ?
);

-- 3. Atomic Due Update (Evaluates new_paid exactly once):
UPDATE student_fee_dues 
SET paid_amount = (@new_paid := paid_amount + ?), 
    balance_amount = net_payable - @new_paid,
    status = CASE 
        WHEN (net_payable - @new_paid) <= 0.00 THEN 'PAID'
        WHEN due_date < CURRENT_DATE THEN 'OVERDUE'
        WHEN @new_paid > 0.00 THEN 'PARTIALLY_PAID'
        ELSE 'UNPAID'
    END
WHERE id = ? AND (net_payable - paid_amount) >= ?;

-- 4. Audit Log entry:
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, changes)
VALUES (?, 'FEE_PAYMENT_COLLECTED', 'student_fee_dues', ?, ?, ?);

COMMIT;
```

---

#### 3.2 Refund and Reversal Safeguards

##### Prevention of Over-Refunds, Multiple Reversals, and Unsettled States:
1. **Status Eligibility:** Refunds and reversals can ONLY be processed against original payments where `status = 'SUCCESS'`. Payments with status `'PENDING'` or `'BOUNCED'` are strictly rejected.
2. **Double-Locking Protocol:** The transaction must acquire row-level locks on BOTH the parent fee due (`student_fee_dues FOR UPDATE`) AND the original payment record (`fee_payments WHERE id = ? FOR UPDATE`).
3. **Cumulative Refund Cap:**
   $$\text{cumulative\_refunded} = \sum_{\substack{\text{status} = \text{'SUCCESS'} \\ \text{parent\_payment\_id} = \text{original\_id}}} \text{amount}$$
   $$\text{remaining\_refundable} = \text{original\_payment.amount} - \text{cumulative\_refunded}$$
   If `requested_refund_amount > remaining_refundable`, the transaction immediately aborts and rolls back (`RefundAmountExceedsOriginalPayment`).
4. **Reversal Mutual Exclusion:** A payment can only be reversed ONCE. If an existing `SUCCESS` reversal references `parent_payment_id`, subsequent reversal requests are rejected.
5. **No Silent Negative Masking:** The system does NOT use `MAX(0, effective_paid)`. If a proposed refund would result in `paid_amount < 0.00`, the transaction fails with an explicit `InvalidLedgerStateException` and rolls back.

##### Refund Transaction Flow (Service Layer + MySQL):
```sql
START TRANSACTION;

-- 1. Lock parent fee due and target payment:
SELECT id, net_payable, paid_amount, balance_amount, due_date, status 
FROM student_fee_dues 
WHERE id = ? FOR UPDATE;

SELECT id, student_fee_due_id, amount, status, transaction_type 
FROM fee_payments 
WHERE id = ? FOR UPDATE;

-- 2. Validate original payment eligibility:
-- if (original.status != 'SUCCESS' || original.transaction_type != 'PAYMENT') ROLLBACK & throw IneligiblePayment;

-- 3. Calculate already refunded total:
SELECT COALESCE(SUM(amount), 0.00) INTO @already_refunded
FROM fee_payments
WHERE parent_payment_id = ? AND status = 'SUCCESS';

-- 4. Validate remaining refundable amount:
-- if (refund_amount > (original.amount - @already_refunded)) ROLLBACK & throw RefundExceedsOriginalPayment;
-- if ((paid_amount - refund_amount) < 0.00) ROLLBACK & throw NegativePaidAmountDisallowed;

-- 5. Insert compensating refund record:
INSERT INTO fee_payments (
    student_fee_due_id, parent_payment_id, receipt_number, 
    transaction_type, amount, payment_date, payment_mode, 
    transaction_reference, received_by_user_id, status, remarks
) VALUES (
    ?, ?, ?, 
    'REFUND', ?, NOW(), 'ONLINE_TRANSFER', 
    ?, ?, 'SUCCESS', ?
);

-- 6. Tag original payment if fully refunded:
UPDATE fee_payments 
SET status = CASE WHEN (@already_refunded + ?) >= amount THEN 'REFUNDED' ELSE status END
WHERE id = ?;

-- 7. Update fee due balance (Evaluates new_paid exactly once):
UPDATE student_fee_dues 
SET paid_amount = (@new_paid := paid_amount - ?), 
    balance_amount = net_payable - @new_paid,
    status = CASE 
        WHEN (net_payable - @new_paid) <= 0.00 THEN 'PAID'
        WHEN due_date < CURRENT_DATE THEN 'OVERDUE'
        WHEN @new_paid > 0.00 THEN 'PARTIALLY_PAID'
        ELSE 'UNPAID'
    END
WHERE id = ?;

-- 8. Audit Log entry:
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, changes)
VALUES (?, 'FEE_PAYMENT_REFUNDED', 'fee_payments', ?, ?, ?);

COMMIT;
```
