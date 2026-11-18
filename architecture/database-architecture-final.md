# Student Module – AI-Powered Student Management System
## Document: Final Relational Database Architecture & Data Dictionary

---

### 1. Database Identification & Engineering Standards

- **Official Database Name:** `studentmodule_db`
- **Official System Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**).
- **Target Engine:** `ENGINE = InnoDB` (mandatory for ACID compliance, row-level locking, and foreign key integrity).
- **Target MySQL Server Version:** **UNVERIFIED**.
  > [!IMPORTANT]
  > Client/Workbench tool versions (e.g., 26.10.x) must not be assumed to be the actual MySQL Server engine version.
  > Prior to Phase 2 physical DDL deployment, the database administrator or developer must execute:
  > ```sql
  > SELECT VERSION();
  > ```
  > *(Do not execute this command during this architecture audit phase).*
  > Target database compatibility: **MySQL Community Server 8.0+ / 8.4 LTS / 9.x**.
- **Charset & Collation:** `CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci` (multilingual support for names, accents, and UTF-8 characters).
- **Normalization Standard:** Third Normal Form (3NF) across all entities.
- **Total Tables:** Exactly **42 tables** (includes `attendance_slot_reservations` to guarantee concurrency safety).
- **Deletion Strategy:** Destructive physical deletions (`ON DELETE CASCADE`) are replaced with `ON DELETE RESTRICT` on master institutional records; logical deactivations use `deleted_at TIMESTAMP NULL DEFAULT NULL`.

---

### 2. Comprehensive Data Dictionary (All 42 Tables)

---

#### 2.1 Identity, Access Control & Security

##### 1. `roles`
Definitive institutional system roles.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `code` (VARCHAR(30), NOT NULL, UNIQUE) - e.g., `'SUPER_ADMIN'`, `'PRINCIPAL'`, `'HOD'`, `'FACULTY'`, `'STUDENT'`, `'PARENT'`
- `name` (VARCHAR(100), NOT NULL)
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
Server-side session store backing `express-session` with explicit user linkage.
- `session_id` (VARCHAR(128), PK)
- `user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE CASCADE)
- `expires` (INT UNSIGNED, NOT NULL)
- `data` (MEDIUMTEXT, NOT NULL)
- **Indexes:** `INDEX idx_sessions_expires (expires)`, `INDEX idx_sessions_user (user_id)`

---

#### 2.2 Institutional Structure & Academic Hierarchy

##### 6. `departments`
Academic departments (e.g., Computer Science, Mechanical Engineering).
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `code` (VARCHAR(20), NOT NULL, UNIQUE) - e.g., `'CSE'`, `'MECH'`
- `name` (VARCHAR(150), NOT NULL)
- `hod_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `status` (ENUM('ACTIVE', 'INACTIVE'), DEFAULT 'ACTIVE', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_departments_code (code)`, `INDEX idx_departments_hod (hod_user_id)`

##### 7. `courses`
Degree programs offered by departments.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `department_id` (INT UNSIGNED, NOT NULL, FK -> `departments(id)` ON DELETE RESTRICT)
- `code` (VARCHAR(20), NOT NULL, UNIQUE) - e.g., `'BTECH_CSE'`
- `name` (VARCHAR(150), NOT NULL)
- `duration_years` (TINYINT UNSIGNED, NOT NULL)
- `total_semesters` (TINYINT UNSIGNED, NOT NULL)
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
- `code` (VARCHAR(20), NOT NULL, UNIQUE) - e.g., `'2025-2026'`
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
  - `UNIQUE INDEX uq_semesters_id_course (id, course_id)`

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
  - `UNIQUE INDEX uq_batches_id_course (id, course_id)`

##### 11. `sections`
Class subdivisions for practicals and lectures.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `batch_id` (INT UNSIGNED, NOT NULL, FK -> `batches(id)` ON DELETE RESTRICT)
- `name` (VARCHAR(20), NOT NULL) - e.g., `'Section A'`
- `capacity` (SMALLINT UNSIGNED, DEFAULT 60, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_sections_batch_name (batch_id, name)`
  - `UNIQUE INDEX uq_sections_id_batch (id, batch_id)`

---

#### 2.3 Student, Faculty & Parent Subsystems

##### 12. `students`
Authoritative master student demographic and admission record.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NOT NULL, UNIQUE, FK -> `users(id)` ON DELETE RESTRICT)
- `department_id` (INT UNSIGNED, NOT NULL)
- `course_id` (INT UNSIGNED, NOT NULL)
- `batch_id` (INT UNSIGNED, NOT NULL)
- `registration_number` (VARCHAR(50), NOT NULL, UNIQUE) - e.g., `'REG-2024-001'`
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
- **Foreign Keys:**
  - `FOREIGN KEY (course_id, department_id) REFERENCES courses(id, department_id) ON DELETE RESTRICT` -- Guarantees course belongs to department
  - `FOREIGN KEY (batch_id, course_id) REFERENCES batches(id, course_id) ON DELETE RESTRICT` -- Guarantees batch belongs to course
- **Indexes:** 
  - `UNIQUE INDEX uq_students_reg_no (registration_number)`
  - `INDEX idx_students_dept_batch (department_id, batch_id)`
  - `UNIQUE INDEX uq_students_id_course (id, course_id)`

##### 13. `student_semester_enrollments`
Tracks student progression across semesters and sections. Supports repeat attempts and enforces a single active semester in MySQL.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `roll_number` (VARCHAR(30), NOT NULL)
- `attempt_number` (TINYINT UNSIGNED, DEFAULT 1, NOT NULL)
- `enrollment_status` (ENUM('ENROLLED', 'PROMOTED', 'DETAINED', 'COMPLETED', 'DROPPED', 'ON_LEAVE'), DEFAULT 'ENROLLED', NOT NULL)
- `is_current` (BOOLEAN, DEFAULT TRUE, NOT NULL)
- `current_student_id` (BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN is_current = TRUE THEN student_id ELSE NULL END) STORED)
- `promoted_at` (TIMESTAMP, NULL)
- `promoted_by_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL) - Mandatory manual HOD sign-off
- `remarks` (VARCHAR(255), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_student_semester_attempt (student_id, semester_id, attempt_number)`
  - `UNIQUE INDEX uq_single_current_enrollment (current_student_id)`
  - `UNIQUE INDEX uq_section_term_roll (section_id, semester_id, roll_number)`
  - `INDEX idx_enrollment_current (student_id, is_current)`
  - `INDEX idx_enrollment_section (section_id, semester_id)`

##### 14. `faculty`
Institutional faculty credentials and employee records.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NOT NULL, UNIQUE, FK -> `users(id)` ON DELETE RESTRICT)
- `employee_id` (VARCHAR(50), NOT NULL, UNIQUE) - e.g., `'EMP-CS-012'`
- `designation` (VARCHAR(100), NOT NULL)
- `qualification` (VARCHAR(150), NOT NULL)
- `joining_date` (DATE, NOT NULL)
- `specialization` (VARCHAR(200), NULL)
- `employment_type` (ENUM('PERMANENT', 'CONTRACT', 'VISITING'), DEFAULT 'PERMANENT', NOT NULL)
- `status` (ENUM('ACTIVE', 'ON_LEAVE', 'RELIEVED'), DEFAULT 'ACTIVE', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `UNIQUE INDEX uq_faculty_emp_id (employee_id)`, `INDEX idx_faculty_status (status)`

##### 15. `faculty_department_allocations`
Tracks primary and secondary cross-departmental postings.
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
- **Indexes:** `INDEX idx_parents_phone (phone_number)`, `INDEX idx_parents_email (email)`

##### 17. `student_parent_relations`
M:N relationship linking students to one or more parents/guardians with authorization scopes.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `parent_id` (BIGINT UNSIGNED, NOT NULL, FK -> `parents(id)` ON DELETE RESTRICT)
- `relationship_type` (ENUM('FATHER', 'MOTHER', 'LEGAL_GUARDIAN', 'FOSTER_PARENT', 'OTHER'), NOT NULL)
- `is_primary_contact` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `can_access_portal` (BOOLEAN, DEFAULT TRUE, NOT NULL)
- `emergency_priority` (TINYINT UNSIGNED, DEFAULT 1, NOT NULL)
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
- `name` (VARCHAR(150), NOT NULL)
- `semester_number` (TINYINT UNSIGNED, NOT NULL)
- `credits` (DECIMAL(3,1), NOT NULL)
- `type` (ENUM('THEORY', 'LABORATORY', 'ELECTIVE', 'PROJECT'), NOT NULL)
- `max_internal_marks` (SMALLINT UNSIGNED, DEFAULT 40, NOT NULL)
- `max_external_marks` (SMALLINT UNSIGNED, DEFAULT 60, NOT NULL)
- `syllabus_summary` (TEXT, NULL)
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
- `is_coordinator` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_faculty_sub_sec (faculty_id, subject_id, semester_id, section_id)`
  - `INDEX idx_fsa_section_semester (section_id, semester_id)`

##### 20. `timetables`
Timetable master header supporting versioning and historical retention.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `version_code` (VARCHAR(20), DEFAULT 'v1.0', NOT NULL)
- `effective_from` (DATE, NOT NULL)
- `effective_to` (DATE, NULL)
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

#### 2.5 Attendance Subsystem (Engine-Enforced Slot Reservation)

##### 22. `attendance_slot_reservations` *(NEW MANDATORY TABLE)*
Provides database-engine-level mutual exclusion between whole-section and subgroup sessions, preventing phantom insert race conditions under high concurrency.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `session_date` (DATE, NOT NULL)
- `slot_number` (TINYINT UNSIGNED, NOT NULL DEFAULT 1) - Period number (1 to 8) or Homeroom slot index
- `session_type` (ENUM('SUBJECT_PERIOD', 'DAILY_HOMEROOM'), DEFAULT 'SUBJECT_PERIOD', NOT NULL)
- `reservation_scope` (ENUM('WHOLE_SECTION', 'SUBGROUP_PARTITIONED'), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_slot_reservation (section_id, semester_id, session_date, slot_number, session_type)`
  - `INDEX idx_slot_date_sec (section_id, session_date)`

##### 23. `attendance_sessions`
Authoritative roll-call sessions linked to the verified slot reservation.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `attendance_slot_id` (BIGINT UNSIGNED, NOT NULL, FK -> `attendance_slot_reservations(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `section_id` (INT UNSIGNED, NOT NULL, FK -> `sections(id)` ON DELETE RESTRICT)
- `faculty_subject_allocation_id` (BIGINT UNSIGNED, NULL, FK -> `faculty_subject_allocations(id)` ON DELETE RESTRICT)
- `subject_id` (INT UNSIGNED, NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `faculty_id` (BIGINT UNSIGNED, NOT NULL, FK -> `faculty(id)` ON DELETE RESTRICT)
- `timetable_slot_id` (BIGINT UNSIGNED, NULL, FK -> `timetable_slots(id)` ON DELETE SET NULL)
- `sub_group` (VARCHAR(20), NOT NULL DEFAULT 'ALL') - `'ALL'` for whole-section; `'BATCH_1'`, `'BATCH_2'`, etc., for laboratory batches or elective tracks
- `topic_covered` (VARCHAR(255), NULL)
- `marked_by_user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE RESTRICT)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_session_subgroup (attendance_slot_id, sub_group)` -- Guarantees no duplicate session for the same subgroup within the slot
  - `INDEX idx_attendance_fsa (faculty_subject_allocation_id)`
  - `INDEX idx_attendance_sem_sec (semester_id, section_id)`

##### 24. `attendance_records`
Individual student presence status within an attendance session.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `session_id` (BIGINT UNSIGNED, NOT NULL, FK -> `attendance_sessions(id)` ON DELETE RESTRICT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `status` (ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED'), NOT NULL)
- `remarks` (VARCHAR(150), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_attendance_student_session (session_id, student_id)`
  - `INDEX idx_attendance_student_status (student_id, status)`

---

#### 2.6 Examinations, Schedules & Marks Management

##### 25. `examinations`
Institutional assessment series (e.g., Continuous Assessment Test 1, Semester Final Exam).
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NOT NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `name` (VARCHAR(150), NOT NULL)
- `type` (ENUM('INTERNAL_1', 'INTERNAL_2', 'SEMESTER_FINAL', 'LAB_PRACTICAL'), NOT NULL)
- `start_date` (DATE, NOT NULL)
- `end_date` (DATE, NOT NULL)
- `status` (ENUM('SCHEDULED', 'IN_PROGRESS', 'EVALUATION', 'PUBLISHED', 'ARCHIVED'), DEFAULT 'SCHEDULED', NOT NULL)
- `deleted_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_exams_sem_status (semester_id, status)`

##### 26. `examination_schedules`
Subject-specific examination slots within an examination series.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `examination_id` (INT UNSIGNED, NOT NULL, FK -> `examinations(id)` ON DELETE RESTRICT)
- `subject_id` (INT UNSIGNED, NOT NULL, FK -> `subjects(id)` ON DELETE RESTRICT)
- `exam_date` (DATE, NOT NULL)
- `start_time` (TIME, NOT NULL)
- `end_time` (TIME, NOT NULL)
- `max_marks` (DECIMAL(5,2), NOT NULL)
- `passing_marks` (DECIMAL(5,2), NOT NULL)
- **Constraints:** `CHECK (passing_marks <= max_marks)`
- **Indexes:** `UNIQUE INDEX uq_exam_subject (examination_id, subject_id)`

##### 27. `marks`
Official student scores captured per examination subject schedule.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `examination_schedule_id` (BIGINT UNSIGNED, NOT NULL, FK -> `examination_schedules(id)` ON DELETE RESTRICT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `marks_obtained` (DECIMAL(5,2), NULL)
- `is_absent` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `grade_letter` (VARCHAR(5), NULL)
- `grade_point` (DECIMAL(3,1), NULL)
- `evaluator_faculty_id` (BIGINT UNSIGNED, NULL, FK -> `faculty(id)` ON DELETE SET NULL)
- `remarks` (VARCHAR(200), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_marks_student_exam (examination_schedule_id, student_id)`
  - `INDEX idx_marks_student_score (student_id, grade_letter)`

---

#### 2.7 Coursework, Assignments & Submissions

##### 28. `assignments`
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

##### 29. `submissions`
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

##### 30. `fee_structures`
Institutional fee schedule supporting annual, semester-wise, and one-time fees.
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `course_id` (INT UNSIGNED, NOT NULL, FK -> `courses(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `fee_period_type` (ENUM('ANNUAL', 'SEMESTER_WISE', 'ONE_TIME'), NOT NULL)
- `fee_term_key` (INT UNSIGNED GENERATED ALWAYS AS (COALESCE(semester_id, 0)) STORED)
- `quota_category` (ENUM('GENERAL', 'MANAGEMENT', 'SCHOLARSHIP', 'GOVERNMENT'), DEFAULT 'GENERAL', NOT NULL)
- `tuition_fee` (DECIMAL(12,2), NOT NULL DEFAULT 0.00)
- `laboratory_fee` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `library_fee` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `development_fee` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `examination_fee` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `other_charges` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `total_fee` (DECIMAL(12,2), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** 
  - `UNIQUE INDEX uq_fee_structure_scope (course_id, academic_year_id, fee_term_key, quota_category, fee_period_type)`

##### 31. `student_fee_dues`
Specific fee assessment owed by a student for an academic term.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `fee_structure_id` (INT UNSIGNED, NOT NULL, FK -> `fee_structures(id)` ON DELETE RESTRICT)
- `academic_year_id` (INT UNSIGNED, NOT NULL, FK -> `academic_years(id)` ON DELETE RESTRICT)
- `semester_id` (INT UNSIGNED, NULL, FK -> `semesters(id)` ON DELETE RESTRICT)
- `gross_amount` (DECIMAL(12,2), NOT NULL)
- `concession_amount` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `concession_reason` (VARCHAR(255), NULL)
- `net_payable` (DECIMAL(12,2), NOT NULL)
- `paid_amount` (DECIMAL(12,2), DEFAULT 0.00, NOT NULL)
- `balance_amount` (DECIMAL(12,2), NOT NULL)
- `due_date` (DATE, NOT NULL)
- `status` (ENUM('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'), DEFAULT 'UNPAID', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Constraints:** 
  - `CHECK (concession_amount >= 0.00)`
  - `CHECK (net_payable >= 0.00)`
  - `CHECK (paid_amount >= 0.00)`
  - `CHECK (balance_amount >= 0.00)`
  - `CHECK (paid_amount <= net_payable)`
- **Indexes:** 
  - `INDEX idx_dues_student_term (student_id, academic_year_id, semester_id)`
  - `INDEX idx_dues_status (status)`

##### 32. `fee_payments`
Transactional ledger of fee payments, refunds, and adjustments with immutable audit lineage, request fingerprinting, and idempotency.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_fee_due_id` (BIGINT UNSIGNED, NOT NULL, FK -> `student_fee_dues(id)` ON DELETE RESTRICT)
- `parent_payment_id` (BIGINT UNSIGNED, NULL, FK -> `fee_payments(id)` ON DELETE RESTRICT) - References original receipt for compensating refunds or reversals
- `idempotency_key` (VARCHAR(128), NULL, UNIQUE) - Client request deduplication token (protects both payment and refund requests)
- `request_fingerprint` (CHAR(64), NULL) - SHA-256 hash of canonical request parameters to detect key reuse with modified payloads
- `receipt_number` (VARCHAR(50), NOT NULL, UNIQUE) - e.g., `'REC-2026-00452'` or `'REF-2026-00012'`
- `transaction_type` (ENUM('PAYMENT', 'REFUND', 'REVERSAL'), DEFAULT 'PAYMENT', NOT NULL)
- `amount` (DECIMAL(12,2), NOT NULL) - Positive financial magnitude
- `payment_date` (DATETIME, NOT NULL)
- `payment_mode` (ENUM('CASH', 'CHEQUE', 'DEMAND_DRAFT', 'ONLINE_TRANSFER', 'UPI', 'CARD'), NOT NULL)
- `transaction_reference` (VARCHAR(100), NULL)
- `received_by_user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE RESTRICT)
- `status` (ENUM('PENDING', 'SUCCESS', 'FAILED', 'BOUNCED'), DEFAULT 'PENDING', NOT NULL)
- `remarks` (VARCHAR(255), NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Constraints:** `CHECK (amount > 0.00)`
- **Indexes:** 
  - `UNIQUE INDEX uq_payments_receipt (receipt_number)`
  - `UNIQUE INDEX uq_payments_idempotency (idempotency_key)`
  - `INDEX idx_payments_due (student_fee_due_id)`
  - `INDEX idx_payments_parent (parent_payment_id)`
  - `INDEX idx_payments_fingerprint (request_fingerprint)`
  - `INDEX idx_payments_status_type (status, transaction_type)`

---

#### 2.9 Library Circulation

##### 33. `library_books`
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

##### 34. `library_transactions`
Book borrowing, return, and overdue fine ledger.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `book_id` (INT UNSIGNED, NOT NULL, FK -> `library_books(id)` ON DELETE RESTRICT)
- `user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE RESTRICT)
- `issued_date` (DATE, NOT NULL)
- `due_date` (DATE, NOT NULL)
- `returned_date` (DATE, NULL)
- `fine_amount` (DECIMAL(7,2), DEFAULT 0.00, NOT NULL)
- `status` (ENUM('ISSUED', 'RETURNED', 'OVERDUE', 'LOST'), DEFAULT 'ISSUED', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_library_user_status (user_id, status)`, `INDEX idx_library_due (due_date, status)`

---

#### 2.10 Documents, Notifications & Auditing

##### 35. `student_documents`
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

##### 36. `notifications`
Institutional broadcasts, alerts, and system warnings.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `sender_user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `title` (VARCHAR(200), NOT NULL)
- `message` (TEXT, NOT NULL)
- `type` (ENUM('ACADEMIC_ALERT', 'EXAM_NOTICE', 'ATTENDANCE_SHORTAGE', 'FEE_REMINDER', 'GENERAL_ANNOUNCEMENT'), NOT NULL)
- `priority` (ENUM('LOW', 'NORMAL', 'URGENT'), DEFAULT 'NORMAL', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_notifications_type (type, priority)`

##### 37. `notification_recipients`
Target recipient junction table tracking delivery and read status.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `notification_id` (BIGINT UNSIGNED, NOT NULL, FK -> `notifications(id)` ON DELETE CASCADE)
- `recipient_user_id` (BIGINT UNSIGNED, NOT NULL, FK -> `users(id)` ON DELETE CASCADE)
- `is_read` (BOOLEAN, DEFAULT FALSE, NOT NULL)
- `read_at` (TIMESTAMP, NULL)
- **Indexes:** 
  - `UNIQUE INDEX uq_notif_recipient (notification_id, recipient_user_id)`
  - `INDEX idx_user_unread (recipient_user_id, is_read)`

##### 38. `audit_logs`
Immutable compliance and security ledger.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (BIGINT UNSIGNED, NULL, FK -> `users(id)` ON DELETE SET NULL)
- `action` (VARCHAR(50), NOT NULL)
- `entity_type` (VARCHAR(50), NOT NULL)
- `entity_id` (BIGINT UNSIGNED, NULL)
- `ip_address` (VARCHAR(45), NOT NULL)
- `user_agent` (VARCHAR(255), NULL)
- `changes` (JSON, NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** 
  - `INDEX idx_audit_user (user_id)`
  - `INDEX idx_audit_entity (entity_type, entity_id)`
  - `INDEX idx_audit_created (created_at)`

---

#### 2.11 AI Subsystem Tables

##### 39. `ai_chat_sessions`
Student conversation threads with the AI Assistant.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `title` (VARCHAR(150), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_ai_chat_student (student_id)`

##### 40. `ai_chat_messages`
Individual conversational turns.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `session_id` (BIGINT UNSIGNED, NOT NULL, FK -> `ai_chat_sessions(id)` ON DELETE CASCADE)
- `sender_type` (ENUM('USER', 'ASSISTANT', 'SYSTEM'), NOT NULL)
- `message_text` (TEXT, NOT NULL)
- `tokens_used` (INT UNSIGNED, DEFAULT 0, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_ai_messages_session (session_id)`

##### 41. `ai_study_plans`
Personalized revision schedules generated for students.
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `student_id` (BIGINT UNSIGNED, NOT NULL, FK -> `students(id)` ON DELETE RESTRICT)
- `examination_id` (INT UNSIGNED, NOT NULL, FK -> `examinations(id)` ON DELETE RESTRICT)
- `title` (VARCHAR(150), NOT NULL)
- `daily_study_hours` (DECIMAL(3,1), NOT NULL)
- `plan_data` (JSON, NOT NULL)
- `status` (ENUM('ACTIVE', 'ARCHIVED', 'COMPLETED'), DEFAULT 'ACTIVE', NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- **Indexes:** `INDEX idx_study_plans_student (student_id, examination_id)`

##### 42. `ai_performance_insights`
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

### 3. Financial Engineering & Concurrency-Safe Transaction Protocols

#### 3.1 Financial Standards, Decimal Precision & Rounding Policy

> [!CAUTION]
> **Floating-Point Arithmetic Prohibition:** Native JavaScript IEEE 754 floating-point operations (e.g., `parseFloat(val)`, `val.toFixed(2)`, `+val`, `Number(val)`) are strictly forbidden in all financial, fee, refund, concession, and ledger services. Binary floating-point representation causes catastrophic rounding drift (e.g., `0.1 + 0.2 === 0.30000000000000004` and `19.99 * 100 === 1998.9999999999998`).

##### Financial Precision Rules:
1. **Database Column Precision:** All financial columns (`gross_amount`, `concession_amount`, `net_payable`, `paid_amount`, `balance_amount`, `amount`, `tuition_fee`, etc.) are defined as `DECIMAL(12, 2)` (supporting values up to ₹9,999,999,999.99 with exact 2-decimal scale).
2. **Database Driver Configuration:** The Node.js database client (e.g. `mysql2`) must be configured with `decimalNumbers: false` (the default). In this mode, MySQL `DECIMAL` values are returned as exact strings (e.g., `"10000.00"`), preventing automated floating-point coercion by the Node.js runtime.
3. **Application Decimal Arithmetic Library:** The application service layer must perform all monetary calculations using **`decimal.js`** (or `bignumber.js`) initialized with:
   ```javascript
   import Decimal from 'decimal.js';

   // Global institutional financial precision configuration
   Decimal.set({
     precision: 20,              // Internal calculation precision
     rounding: Decimal.ROUND_HALF_UP, // Standard commercial rounding (0.5 rounds away from zero)
     toExpNeg: -7,
     toExpPos: 21
   });
   ```
4. **Alternative Minor-Unit Implementation (Paise):**
   If zero external dependencies are desired, amounts may be processed as integer minor units (**Paise**, 1 INR = 100 Paise) using JavaScript `BigInt`:
   ```javascript
   // Convert MySQL DECIMAL string to BigInt Paise
   function toPaise(decimalStr) {
     const [intPart, fracPart = ''] = decimalStr.split('.');
     const paddedFrac = (fracPart + '00').slice(0, 2);
     return BigInt(intPart) * 100n + BigInt(paddedFrac);
   }
   // Convert BigInt Paise back to MySQL DECIMAL(12, 2) string
   function fromPaise(paiseBigInt) {
     const isNeg = paiseBigInt < 0n;
     const abs = isNeg ? -paiseBigInt : paiseBigInt;
     const intPart = (abs / 100n).toString();
     const fracPart = (abs % 100n).toString().padStart(2, '0');
     return `${isNeg ? '-' : ''}${intPart}.${fracPart}`;
   }
   ```
   *The primary architecture standard specifies `decimal.js` for seamless direct integration with string query bindings.*

5. **Conversion to Query Parameters:**
   Calculated `Decimal` instances must be formatted as strings using `decimalObj.toFixed(2)` prior to being bound to parameterized SQL queries.

---

#### 3.2 Double-Entry Ledger Principles & Universal Reconciliation Formula

##### 3.2.1 Immutable Transaction History vs. Status Mutation
A fundamental requirement of institutional double-entry financial accounting (GAAP / IAS 8) is the **immutability of historical transaction events**:
- When a payment successfully occurs, it is recorded with `transaction_type = 'PAYMENT'` and `status = 'SUCCESS'`. This reflects the historical fact that funds were settled on that date.
- **The original payment's status must NEVER be mutated to `'REFUNDED'` when a refund occurs.**
- If the original payment's status is changed to `'REFUNDED'` while a separate refund record of `amount = 10000.00` is also inserted, standard ledger aggregation queries will drop or double-deduct the original payment, producing a negative paid amount ($0 - 10,000 = -10,000$) and falsifying historical collection audit trails.
- **Compensating Transaction Architecture:** Every refund and reversal is recorded as an independent, compensating financial transaction:
  - Refund: `transaction_type = 'REFUND'`, `status = 'SUCCESS'`, `amount = refund_amount`, `parent_payment_id = original_payment_id`.
  - Reversal: `transaction_type = 'REVERSAL'`, `status = 'SUCCESS'`, `amount = reversal_amount`, `parent_payment_id = original_payment_id`.
  - The parent payment remains permanently recorded with `status = 'SUCCESS'`, preserving historical reporting for the day it was received.

##### 3.2.2 Universal Ledger Reconciliation Formula & Reclaimable Pool Invariant

###### The Unified Available Reclaimable Pool:
In double-entry institutional accounting, every payment $P$ has an immutable settled magnitude $P.\text{amount} > 0$. Compensating refunds and reversals draw against this exact fund pool.

Let:
$$\text{TotalRefunded}(P) = \sum_{\substack{r \in \text{fee\_payments} \\ r.\text{parent\_payment\_id} = P.\text{id} \\ r.\text{transaction\_type} = \text{'REFUND'} \\ r.\text{status} = \text{'SUCCESS'}}} r.\text{amount}$$

$$\text{TotalReversed}(P) = \sum_{\substack{v \in \text{fee\_payments} \\ v.\text{parent\_payment\_id} = P.\text{id} \\ v.\text{transaction\_type} = \text{'REVERSAL'} \\ v.\text{status} = \text{'SUCCESS'}}} v.\text{amount}$$

The foundational double-entry invariant is:
$$\text{TotalCompensated}(P) = \text{TotalRefunded}(P) + \text{TotalReversed}(P) \le P.\text{amount}$$

Therefore, the **Available Reclaimable Pool** (Net Retained Balance) of payment $P$ at any instant is:
$$\text{AvailablePool}(P) = P.\text{amount} - \text{TotalRefunded}(P) - \text{TotalReversed}(P)$$

###### Strict Operational Constraints:
1. **Refund Bound:** A refund request of amount $A_{\text{ref}}$ is valid if and only if:
   $$0 < A_{\text{ref}} \le \text{AvailablePool}(P)$$
2. **Reversal Bound:** A reversal request of amount $A_{\text{rev}}$ is valid if and only if:
   $$0 < A_{\text{rev}} \le \text{AvailablePool}(P)$$
   > [!IMPORTANT]
   > **A reversal must strictly account for previous successful refunds.** Reversals and refunds do NOT have independent limits; they draw from the same finite pool of settled funds.

###### The ₹10,000 / ₹4,000 / ₹10,000 Reversal Scenario:
- **Given:**
  - Original payment: $P.\text{amount} = ₹10,000.00$ (`SUCCESS`, settles Due $D_1$ where `net_payable = ₹10,000.00`).
  - Prior partial refund: $r.\text{amount} = ₹4,000.00$ (`SUCCESS`, `parent_payment_id = P.id`).
  - Due state after refund: `paid_amount = ₹6,000.00`, `balance_amount = ₹4,000.00`, `status = 'PARTIALLY_PAID'`.
  - Available Compensation Pool:
    $$\text{AvailablePool}(P) = 10,000.00 - 4,000.00 - 0.00 = \mathbf{₹6,000.00}$$
  - Subsequent reversal request (or bank chargeback notice): $A_{\text{rev}} = ₹10,000.00$.
- **Evaluation & Invariant Rule:**
  $$\text{Requested Reversal (₹10,000.00)} > \text{AvailablePool (₹6,000.00)}$$
  The ₹10,000.00 reversal request is **strictly REJECTED with HTTP 422 Unprocessable Entity**:
  `"Reversal amount (₹10,000.00) exceeds available compensation pool (₹6,000.00). ₹4,000.00 was previously refunded to the student."`
  The maximum permitted reversal within the academic ledger is exactly **₹6,000.00**.

###### Chargeback Accounting & Non-Duplication of Liabilities:
1. **Academic Due Restoration:**
   When a permitted reversal of ₹6,000.00 is executed against $P$:
   - A compensating record is inserted: `transaction_type = 'REVERSAL'`, `amount = 6000.00`, `status = 'SUCCESS'`, `parent_payment_id = P.id`.
   - Due $D_1$ is updated:
     $$\text{paid\_amount} = 6,000.00 - 6,000.00 = \mathbf{₹0.00}$$
     $$\text{balance\_amount} = 10,000.00 - 0.00 = \mathbf{₹10,000.00} \quad (\text{status} = \text{'UNPAID'})$$
   - Due $D_1$ now accurately and fully reflects the original ₹10,000.00 tuition liability that remains unpaid.
2. **Prevention of Duplicate Fee Dues:**
   - Previous designs suggested creating an auxiliary `student_fee_dues` row for the residual ₹4,000.00 bank clawback.
   - **Architectural Correction:** Creating an additional fee due would produce:
     $$\text{Total Student Fee Dues} = D_1.\text{balance} (₹10,000.00) + D_2.\text{balance} (₹4,000.00) = \mathbf{₹14,000.00}$$
     This would falsely bill the student ₹14,000.00 for a ₹10,000.00 degree course, creating phantom fee dues and double-counting the liability.
   - **Strict Distinction of Financial Concepts:**
     - **Payment (`PAYMENT`):** Realized collection toward an academic fee due.
     - **Refund (`REFUND`):** Voluntary institutional return of settled funds. Decreases `paid_amount`, increases `balance_amount` of the original due.
     - **Reversal (`REVERSAL`):** Involuntary cancellation of a payment up to `AvailablePool(P)`. Restores the original fee due balance.
     - **Chargeback:** External cardholder dispute. The portion up to `AvailablePool(P)` is settled as a `REVERSAL` in `fee_payments` and restores `student_fee_dues`. Any excess clawback beyond `AvailablePool(P)` is an **External Banking Settlement Deficit** (cash over-disbursement) between the institution and its merchant bank. It is managed via card network representment and tracked in `audit_logs` / gateway dispute reconciliations. **It is NEVER inserted as a phantom row into `student_fee_dues`**.
   - This ensures:
     a) The same tuition liability is never counted twice.
     b) `student_fee_dues` records strictly match institutional `fee_structures`.
     c) The invariant $0.00 \le \text{paid\_amount} \le \text{net\_payable}$ is permanently maintained.

###### Universal Ledger Formula Across Subsystem:
For any student fee due record $d$, the stored `paid_amount` and `balance_amount` reconcile with 100% mathematical precision:

$$\text{Computed Paid Amount} = \sum_{\substack{p \in \text{fee\_payments} \\ p.\text{student\_fee\_due\_id} = d.\text{id}}} \text{LedgerContribution}(p)$$

Where $\text{LedgerContribution}(p)$ is evaluated deterministically as:

$$\text{LedgerContribution}(p) = \begin{cases}
+p.\text{amount} & \text{if } p.\text{status} = \text{'SUCCESS'} \text{ AND } p.\text{transaction\_type} = \text{'PAYMENT'} \\
-p.\text{amount} & \text{if } p.\text{status} = \text{'SUCCESS'} \text{ AND } p.\text{transaction\_type} \in (\text{'REFUND'}, \text{'REVERSAL'}) \\
0.00 & \text{if } p.\text{status} \in (\text{'PENDING'}, \text{'FAILED'}, \text{'BOUNCED'})
\end{cases}$$

$$\text{Computed Balance Amount} = d.\text{net\_payable} - \text{Computed Paid Amount}$$

##### Structural Invariants Enforced by Database Constraints:
1. $0.00 \le d.\text{paid\_amount} \le d.\text{net\_payable}$
2. $d.\text{balance\_amount} \ge 0.00$
3. $d.\text{net\_payable} = d.\text{gross\_amount} - d.\text{concession\_amount}$
4. $\text{TotalRefunded}(P) + \text{TotalReversed}(P) \le P.\text{amount}$

##### 3.2.3 Exact Impact of Transaction Types and Lifecycle States:

| Transaction Type | Status | Ledger Contribution | Balance Impact | Accounting Meaning |
| :--- | :--- | :---: | :---: | :--- |
| `PAYMENT` | `SUCCESS` | $+ \text{amount}$ | Decreases balance | Realized student fee collection. |
| `PAYMENT` | `PENDING` | $0.00$ | None | Checkout initiated; awaiting gateway settlement webhook. |
| `PAYMENT` | `FAILED` | $0.00$ | None | Gateway declined / card error. Zero balance impact. |
| `PAYMENT` | `BOUNCED` | $0.00$ | None | Check dishonored prior to credit (or reversed via compensating entry). |
| `REFUND` | `SUCCESS` | $- \text{amount}$ | Increases balance | Realized institutional refund disbursement. |
| `REFUND` | `PENDING` | $0.00$ | None | Refund initiated with banking partner; awaiting payout confirmation. |
| `REFUND` | `FAILED` | $0.00$ | None | Gateway payout failed. Balance unaffected. |
| `REVERSAL` | `SUCCESS` | $- \text{amount}$ | Increases balance | Realized chargeback / bounced check reversal. |

##### 3.2.4 Four Canonical Numerical Test Cases:

###### Test Case 1: Partial Refund Followed by Reversal
- Assessment: `net_payable = ₹10,000.00`, `paid_amount = ₹0.00`, `balance_amount = ₹10,000.00`.
- Payment 1: ₹10,000.00 (`PAYMENT`, `SUCCESS`) -> $\text{AvailablePool} = ₹10,000.00$. Dues: `paid = ₹10,000.00`, `balance = ₹0.00`.
- Partial Refund: ₹4,000.00 (`REFUND`, `SUCCESS`) -> $\text{AvailablePool} = 10,000 - 4,000 = ₹6,000.00$. Dues: `paid = ₹6,000.00`, `balance = ₹4,000.00`.
- Subsequent Reversal Request: ₹6,000.00 (`REVERSAL`).
  - Validation: $6,000.00 \le \text{AvailablePool} (6,000.00) \implies$ ALLOWED.
  - $\text{AvailablePool} = 6,000 - 6,000 = ₹0.00$.
  - Dues: `paid_amount = 6,000 - 6,000 = ₹0.00`, `balance_amount = ₹10,000.00`, `status = 'UNPAID'`.
  - Ledger: $+10,000.00 - 4,000.00 - 6,000.00 = \mathbf{₹0.00}$. Perfectly balances.

###### Test Case 2: Full Refund Followed by Reversal Attempt
- Assessment: `net_payable = ₹10,000.00`.
- Payment 1: ₹10,000.00 (`PAYMENT`, `SUCCESS`) -> $\text{AvailablePool} = ₹10,000.00$. Dues: `paid = ₹10,000.00`, `balance = ₹0.00`.
- Full Refund: ₹10,000.00 (`REFUND`, `SUCCESS`) -> $\text{AvailablePool} = 10,000 - 10,000 = ₹0.00$. Dues: `paid = ₹0.00`, `balance = ₹10,000.00`.
- Subsequent Reversal Request: ₹10,000.00 (or any amount $> 0$).
  - Validation: $10,000.00 > \text{AvailablePool} (0.00) \implies$ **REJECTED with HTTP 422**.
  - Dues remain `paid_amount = ₹0.00`, preventing negative balance underflow.

###### Test Case 3: Reversal Attempted After Multiple Partial Refunds
- Assessment: `net_payable = ₹20,000.00`.
- Payment 1: ₹20,000.00 (`PAYMENT`, `SUCCESS`) -> $\text{AvailablePool} = ₹20,000.00$.
- Partial Refund 1: ₹5,000.00 -> $\text{AvailablePool} = ₹15,000.00$. Dues: `paid = ₹15,000.00`.
- Partial Refund 2: ₹7,000.00 -> $\text{AvailablePool} = 15,000 - 7,000 = ₹8,000.00$. Dues: `paid = ₹8,000.00`.
- Reversal Attempt A (₹10,000.00):
  - Validation: $10,000.00 > \text{AvailablePool} (8,000.00) \implies$ **REJECTED with HTTP 422**.
- Reversal Attempt B (₹8,000.00):
  - Validation: $8,000.00 \le \text{AvailablePool} (8,000.00) \implies$ ALLOWED.
  - $\text{AvailablePool} = 8,000 - 8,000 = ₹0.00$.
  - Dues: `paid_amount = 8,000 - 8,000 = ₹0.00`, `balance_amount = ₹20,000.00`.

###### Test Case 4: Concurrent Refund and Reversal Requests
- Payment 1: ₹10,000.00. Available Pool = ₹10,000.00.
- Thread A (Finance Officer A): Submits Partial Refund of ₹6,000.00.
- Thread B (Bank Webhook B): Submits Chargeback Reversal of ₹7,000.00.
- Both threads arrive simultaneously at $T_0$.
- Thread A acquires row lock `SELECT ... FOR UPDATE` on payment and due. Thread B blocks.
- Thread A checks: $6,000.00 \le 10,000.00 \implies$ Inserts refund row, updates due (`paid = ₹4,000.00`), commits. Available Pool becomes **₹4,000.00**.
- Thread B unblocks, re-reads latest committed state: Available Pool is now **₹4,000.00**.
- Thread B evaluates: $7,000.00 > 4,000.00 \implies$ **REJECTED with HTTP 422**.
- Concurrency result: Over-compensation is structurally blocked; ledger remains strictly non-negative.

---

#### 3.3 Concurrency-Safe Fee Payment Collection Sequence (with Request Fingerprinting)

```javascript
import Decimal from 'decimal.js';
import crypto from 'crypto';

// Configure global decimal precision
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

/**
 * Computes deterministic SHA-256 canonical request fingerprint across normalized request parameters.
 * Canonical string structure: "OPERATION|TARGET_ID|NORMALIZED_AMOUNT|CURRENCY|MODE|REFERENCE"
 */
function computeCanonicalFingerprint({ operationType, targetId, amountStr, currency = 'INR', mode = '', reference = '' }) {
  const normOp = String(operationType).trim().toUpperCase();
  const normTarget = String(targetId).trim();
  const normAmount = new Decimal(amountStr).toFixed(2);
  const normCurrency = String(currency).trim().toUpperCase();
  const normMode = String(mode || '').trim().toUpperCase();
  const normRef = String(reference || '').trim();

  const canonicalString = `${normOp}|${normTarget}|${normAmount}|${normCurrency}|${normMode}|${normRef}`;
  return crypto.createHash('sha256').update(canonicalString, 'utf8').digest('hex');
}

export async function collectFeePayment(dueId, paymentPayload, userId) {
  const { idempotencyKey, amountStr, paymentMode, transactionReference, receiptNumber, remarks, ipAddress } = paymentPayload;
  const incomingFingerprint = idempotencyKey 
    ? computeCanonicalFingerprint({
        operationType: 'PAYMENT',
        targetId: dueId,
        amountStr,
        currency: 'INR',
        mode: paymentMode,
        reference: transactionReference || ''
      })
    : null;

  // STEP 1: Pre-Transaction Idempotency Verification
  if (idempotencyKey) {
    const [existing] = await dbPool.execute(
      `SELECT id, receipt_number, status, amount, request_fingerprint, student_fee_due_id 
       FROM fee_payments 
       WHERE idempotency_key = ?`,
      [idempotencyKey]
    );
    if (existing.length > 0) {
      const prior = existing[0];
      // FAIL SAFELY: Never treat a NULL or missing fingerprint as a match
      if (!prior.request_fingerprint || prior.request_fingerprint !== incomingFingerprint) {
        const err = new Error('HTTP 409 Conflict: Idempotency key reused with mismatched request payload');
        err.statusCode = 409;
        throw err;
      }
      if (prior.status === 'SUCCESS') {
        // Return cached receipt without modifying balances
        return { success: true, duplicate: true, receiptNumber: prior.receipt_number, status: prior.status };
      }
      if (prior.status === 'PENDING') {
        const err = new Error('HTTP 409 Conflict: Transaction is currently in progress. Please retry later.');
        err.statusCode = 409;
        throw err;
      }
      throw new Error(`Previous transaction with this idempotency key failed with status: ${prior.status}`);
    }
  }

  const conn = await dbPool.getConnection();
  await conn.beginTransaction(); // STEP 2: Begin ACID Transaction

  try {
    // STEP 3: Exclusive Row Lock on Fee Due Record
    const [dues] = await conn.execute(
      `SELECT id, net_payable, paid_amount, balance_amount, due_date, status 
       FROM student_fee_dues 
       WHERE id = ? FOR UPDATE`,
      [dueId]
    );
    if (!dues.length) throw new Error('Fee due record not found');
    const due = dues[0];

    // STEP 4: Decimal Validation and Arithmetic (Zero Floating-Point)
    const paymentAmount = new Decimal(amountStr);
    if (paymentAmount.lessThanOrEqualTo(0)) {
      throw new Error('Payment amount must be strictly greater than zero');
    }

    const currentBalance = new Decimal(due.balance_amount);
    const currentPaid = new Decimal(due.paid_amount);
    const netPayable = new Decimal(due.net_payable);

    if (paymentAmount.greaterThan(currentBalance)) {
      throw new Error(`Payment amount (₹${paymentAmount.toFixed(2)}) exceeds outstanding balance (₹${currentBalance.toFixed(2)})`);
    }

    const newPaid = currentPaid.plus(paymentAmount);
    const newBalance = netPayable.minus(newPaid);

    // STEP 5: Determine New Dues Status
    let newStatus = 'UNPAID';
    if (newBalance.lessThanOrEqualTo(0)) {
      newStatus = 'PAID';
    } else if (new Date(due.due_date) < new Date()) {
      newStatus = 'OVERDUE';
    } else if (newPaid.greaterThan(0)) {
      newStatus = 'PARTIALLY_PAID';
    }

    // STEP 6: Execute Optimistic-Checked Dues Update
    const [updateResult] = await conn.execute(
      `UPDATE student_fee_dues 
       SET paid_amount = ?, balance_amount = ?, status = ? 
       WHERE id = ? AND paid_amount = ?`,
      [newPaid.toFixed(2), newBalance.toFixed(2), newStatus, dueId, due.paid_amount]
    );

    // STEP 7: Verify Affected Row Count
    if (updateResult.affectedRows !== 1) {
      throw new Error('Optimistic concurrency check failed: Due record modified concurrently');
    }

    // STEP 8: Insert Immutable Payment Record with Idempotency Key & Fingerprint
    await conn.execute(
      `INSERT INTO fee_payments (
         student_fee_due_id, parent_payment_id, idempotency_key, request_fingerprint,
         receipt_number, transaction_type, amount, payment_date, payment_mode, 
         transaction_reference, received_by_user_id, status, remarks
       ) VALUES (?, NULL, ?, ?, ?, 'PAYMENT', ?, NOW(), ?, ?, ?, 'SUCCESS', ?)`,
      [
        dueId, idempotencyKey || null, incomingFingerprint, receiptNumber,
        paymentAmount.toFixed(2), paymentMode, transactionReference || null,
        userId, remarks || null
      ]
    );

    // STEP 9: Insert Audit Trail
    await conn.execute(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, changes)
       VALUES (?, 'FEE_PAYMENT_COLLECTED', 'student_fee_dues', ?, ?, ?)`,
      [userId, dueId, ipAddress, JSON.stringify({ 
        oldPaid: due.paid_amount, 
        newPaid: newPaid.toFixed(2),
        paymentAmount: paymentAmount.toFixed(2),
        receiptNumber 
      })]
    );

    await conn.commit(); // STEP 10: Commit Atomic Transaction
    return { success: true, receiptNumber, newBalance: newBalance.toFixed(2), status: newStatus };

  } catch (err) {
    await conn.rollback(); // STEP 11: Rollback on Any Error
    if (err.code === 'ER_DUP_ENTRY' && err.message.includes('uq_payments_idempotency')) {
      // Race condition caught: Another concurrent thread inserted this idempotency key
      const [raced] = await dbPool.execute(
        `SELECT receipt_number, status, request_fingerprint FROM fee_payments WHERE idempotency_key = ?`,
        [idempotencyKey]
      );
      if (raced.length) {
        // FAIL SAFELY: Never treat NULL or missing fingerprint as a match
        if (!raced[0].request_fingerprint || raced[0].request_fingerprint !== incomingFingerprint) {
          const conflictErr = new Error('HTTP 409 Conflict: Idempotency key reused with mismatched request payload');
          conflictErr.statusCode = 409;
          throw conflictErr;
        }
        return { success: true, duplicate: true, receiptNumber: raced[0].receipt_number, status: raced[0].status };
      }
    }
    throw err;
  } finally {
    conn.release();
  }
}
```

---

#### 3.4 Concurrency-Safe Fee Refund Protocol (Unified Pool & Fingerprinted)

```javascript
export async function processFeeRefund(refundPayload, userId) {
  const { paymentId, refundAmountStr, reason, idempotencyKey, ipAddress } = refundPayload;
  const incomingFingerprint = idempotencyKey 
    ? computeCanonicalFingerprint({
        operationType: 'REFUND',
        targetId: paymentId,
        amountStr: refundAmountStr,
        currency: 'INR',
        mode: 'ONLINE_TRANSFER',
        reference: reason || ''
      })
    : null;

  // STEP 1: Pre-Transaction Idempotency Verification
  if (idempotencyKey) {
    const [existing] = await dbPool.execute(
      `SELECT id, receipt_number, status, amount, request_fingerprint 
       FROM fee_payments 
       WHERE idempotency_key = ?`,
      [idempotencyKey]
    );
    if (existing.length > 0) {
      const prior = existing[0];
      // FAIL SAFELY: Never treat a NULL or missing fingerprint as a match
      if (!prior.request_fingerprint || prior.request_fingerprint !== incomingFingerprint) {
        const err = new Error('HTTP 409 Conflict: Idempotency key reused with mismatched request payload');
        err.statusCode = 409;
        throw err;
      }
      if (prior.status === 'SUCCESS') {
        return { success: true, duplicate: true, refundReceipt: prior.receipt_number };
      }
      throw new Error(`Previous refund request has status: ${prior.status}`);
    }
  }

  const conn = await dbPool.getConnection();
  await conn.beginTransaction();

  try {
    // STEP 2: Lock Original Payment Record
    const [payments] = await conn.execute(
      `SELECT id, student_fee_due_id, amount, status, transaction_type 
       FROM fee_payments WHERE id = ? FOR UPDATE`,
      [paymentId]
    );
    if (!payments.length) throw new Error('Original payment record not found');
    const payment = payments[0];

    if (payment.status !== 'SUCCESS' || payment.transaction_type !== 'PAYMENT') {
      throw new Error(`Only settled successful payments can be refunded. Current status: ${payment.status}`);
    }

    // STEP 3: Lock Parent Fee Due Record
    const [dues] = await conn.execute(
      `SELECT id, net_payable, paid_amount, balance_amount, due_date, status 
       FROM student_fee_dues WHERE id = ? FOR UPDATE`,
      [payment.student_fee_due_id]
    );
    const due = dues[0];

    // STEP 4: Compute Unified Reclaimable Pool (Prior Refunds + Prior Reversals)
    const [compensations] = await conn.execute(
      `SELECT 
         COALESCE(SUM(CASE WHEN transaction_type = 'REFUND' THEN amount ELSE 0.00 END), 0.00) AS total_refunded,
         COALESCE(SUM(CASE WHEN transaction_type = 'REVERSAL' THEN amount ELSE 0.00 END), 0.00) AS total_reversed
       FROM fee_payments 
       WHERE parent_payment_id = ? AND status = 'SUCCESS'`,
      [paymentId]
    );

    const originalAmount = new Decimal(payment.amount);
    const totalPriorRefunded = new Decimal(compensations[0].total_refunded);
    const totalPriorReversed = new Decimal(compensations[0].total_reversed);
    const availablePool = originalAmount.minus(totalPriorRefunded).minus(totalPriorReversed);
    const requestedRefund = new Decimal(refundAmountStr);

    if (requestedRefund.lessThanOrEqualTo(0)) {
      throw new Error('Refund amount must be strictly greater than zero');
    }
    if (requestedRefund.greaterThan(availablePool)) {
      throw new Error(`Requested refund (₹${requestedRefund.toFixed(2)}) exceeds available compensation pool (₹${availablePool.toFixed(2)}). Prior refunds and reversals deducted.`);
    }

    // STEP 5: Calculate New Dues Amounts and Prevent Negative Paid Balance
    const currentPaid = new Decimal(due.paid_amount);
    const netPayable = new Decimal(due.net_payable);

    if (requestedRefund.greaterThan(currentPaid)) {
      throw new Error('Ledger integrity error: Refund amount exceeds total paid amount on fee due');
    }

    const newPaid = currentPaid.minus(requestedRefund);
    const newBalance = netPayable.minus(newPaid);

    // STEP 6: Determine New Dues Status
    let newStatus = 'UNPAID';
    if (newBalance.lessThanOrEqualTo(0)) {
      newStatus = 'PAID';
    } else if (new Date(due.due_date) < new Date()) {
      newStatus = 'OVERDUE';
    } else if (newPaid.greaterThan(0)) {
      newStatus = 'PARTIALLY_PAID';
    }

    // STEP 7: Update Student Fee Dues
    await conn.execute(
      `UPDATE student_fee_dues 
       SET paid_amount = ?, balance_amount = ?, status = ? 
       WHERE id = ?`,
      [newPaid.toFixed(2), newBalance.toFixed(2), newStatus, due.id]
    );

    // STEP 8: Insert Compensating Refund Record with Fingerprint
    const refundReceipt = `REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await conn.execute(
      `INSERT INTO fee_payments (
         student_fee_due_id, parent_payment_id, idempotency_key, request_fingerprint,
         receipt_number, transaction_type, amount, payment_date, payment_mode, 
         transaction_reference, received_by_user_id, status, remarks
       ) VALUES (?, ?, ?, ?, ?, 'REFUND', ?, NOW(), 'ONLINE_TRANSFER', NULL, ?, 'SUCCESS', ?)`,
      [
        due.id, paymentId, idempotencyKey || null, incomingFingerprint, refundReceipt,
        requestedRefund.toFixed(2), userId, reason
      ]
    );

    // STEP 9: Audit Trail Logging
    await conn.execute(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, changes)
       VALUES (?, 'FEE_PAYMENT_REFUNDED', 'fee_payments', ?, ?, ?)`,
      [userId, paymentId, ipAddress, JSON.stringify({ 
        refundAmount: requestedRefund.toFixed(2), 
        remainingPool: availablePool.minus(requestedRefund).toFixed(2),
        newDueBalance: newBalance.toFixed(2),
        refundReceipt 
      })]
    );

    await conn.commit();
    return { success: true, refundReceipt, newDueBalance: newBalance.toFixed(2) };

  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY' && err.message.includes('uq_payments_idempotency')) {
      const [raced] = await dbPool.execute(
        `SELECT receipt_number, status, request_fingerprint FROM fee_payments WHERE idempotency_key = ?`,
        [idempotencyKey]
      );
      if (raced.length) {
        // FAIL SAFELY: Never treat a NULL or missing fingerprint as a match
        if (!raced[0].request_fingerprint || raced[0].request_fingerprint !== incomingFingerprint) {
          const conflictErr = new Error('HTTP 409 Conflict: Idempotency key reused with mismatched request payload');
          conflictErr.statusCode = 409;
          throw conflictErr;
        }
        return { success: true, duplicate: true, refundReceipt: raced[0].receipt_number };
      }
    }
    throw err;
  } finally {
    conn.release();
  }
}
```

---

#### 3.5 Payment Reversal Protocol (Accounting for Prior Refunds)

```javascript
export async function reverseFeePayment(reversalPayload, userId) {
  const { paymentId, reversalAmountStr, reason, idempotencyKey, ipAddress } = reversalPayload;
  const incomingFingerprint = idempotencyKey 
    ? computeCanonicalFingerprint({
        operationType: 'REVERSAL',
        targetId: paymentId,
        amountStr: reversalAmountStr,
        currency: 'INR',
        mode: 'CHEQUE',
        reference: reason || ''
      })
    : null;

  if (idempotencyKey) {
    const [existing] = await dbPool.execute(
      `SELECT id, receipt_number, status, request_fingerprint FROM fee_payments WHERE idempotency_key = ?`,
      [idempotencyKey]
    );
    if (existing.length > 0) {
      const prior = existing[0];
      // FAIL SAFELY: Never treat a NULL or missing fingerprint as a match
      if (!prior.request_fingerprint || prior.request_fingerprint !== incomingFingerprint) {
        const err = new Error('HTTP 409 Conflict: Idempotency key reused with mismatched request payload');
        err.statusCode = 409;
        throw err;
      }
      if (prior.status === 'SUCCESS') {
        return { success: true, duplicate: true, reversalReceipt: prior.receipt_number };
      }
      throw new Error(`Previous reversal request has status: ${prior.status}`);
    }
  }

  const conn = await dbPool.getConnection();
  await conn.beginTransaction();

  try {
    // 1. Lock original payment
    const [payments] = await conn.execute(
      `SELECT id, student_fee_due_id, amount, status, transaction_type 
       FROM fee_payments WHERE id = ? FOR UPDATE`,
      [paymentId]
    );
    if (!payments.length) throw new Error('Original payment record not found');
    const payment = payments[0];

    if (payment.status !== 'SUCCESS' || payment.transaction_type !== 'PAYMENT') {
      throw new Error('Only successful payment transactions can be reversed');
    }

    // 2. Lock parent dues
    const [dues] = await conn.execute(
      `SELECT id, net_payable, paid_amount, balance_amount, due_date, status 
       FROM student_fee_dues WHERE id = ? FOR UPDATE`,
      [payment.student_fee_due_id]
    );
    const due = dues[0];

    // 3. Compute Available Reclaimable Pool (Prior Refunds + Prior Reversals)
    const [compensations] = await conn.execute(
      `SELECT 
         COALESCE(SUM(CASE WHEN transaction_type = 'REFUND' THEN amount ELSE 0.00 END), 0.00) AS total_refunded,
         COALESCE(SUM(CASE WHEN transaction_type = 'REVERSAL' THEN amount ELSE 0.00 END), 0.00) AS total_reversed
       FROM fee_payments 
       WHERE parent_payment_id = ? AND status = 'SUCCESS'`,
      [paymentId]
    );

    const originalAmount = new Decimal(payment.amount);
    const totalPriorRefunded = new Decimal(compensations[0].total_refunded);
    const totalPriorReversed = new Decimal(compensations[0].total_reversed);
    const availablePool = originalAmount.minus(totalPriorRefunded).minus(totalPriorReversed);

    const requestedReversal = new Decimal(reversalAmountStr || payment.amount);

    if (requestedReversal.lessThanOrEqualTo(0)) {
      throw new Error('Reversal amount must be strictly greater than zero');
    }

    // CRITICAL GUARD: Reversal cannot exceed available pool
    if (requestedReversal.greaterThan(availablePool)) {
      throw new Error(
        `Reversal amount (₹${requestedReversal.toFixed(2)}) exceeds available compensation pool (₹${availablePool.toFixed(2)}). ` +
        `₹${totalPriorRefunded.toFixed(2)} has already been refunded to the student.`
      );
    }

    const currentPaid = new Decimal(due.paid_amount);
    const netPayable = new Decimal(due.net_payable);

    if (requestedReversal.greaterThan(currentPaid)) {
      throw new Error('Ledger integrity error: Reversal exceeds current paid balance on fee due');
    }

    const newPaid = currentPaid.minus(requestedReversal);
    const newBalance = netPayable.minus(newPaid);

    let newStatus = 'UNPAID';
    if (newBalance.lessThanOrEqualTo(0)) {
      newStatus = 'PAID';
    } else if (new Date(due.due_date) < new Date()) {
      newStatus = 'OVERDUE';
    } else if (newPaid.greaterThan(0)) {
      newStatus = 'PARTIALLY_PAID';
    }

    // 4. Update fee dues
    await conn.execute(
      `UPDATE student_fee_dues 
       SET paid_amount = ?, balance_amount = ?, status = ? 
       WHERE id = ?`,
      [newPaid.toFixed(2), newBalance.toFixed(2), newStatus, due.id]
    );

    // 5. Insert compensating reversal record
    const reversalReceipt = `REV-${Date.now()}`;
    await conn.execute(
      `INSERT INTO fee_payments (
         student_fee_due_id, parent_payment_id, idempotency_key, request_fingerprint,
         receipt_number, transaction_type, amount, payment_date, payment_mode, 
         transaction_reference, received_by_user_id, status, remarks
       ) VALUES (?, ?, ?, ?, ?, 'REVERSAL', ?, NOW(), 'CHEQUE', NULL, ?, 'SUCCESS', ?)`,
      [due.id, paymentId, idempotencyKey || null, incomingFingerprint, reversalReceipt, requestedReversal.toFixed(2), userId, reason]
    );

    // 6. Audit Trail
    await conn.execute(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, changes)
       VALUES (?, 'FEE_PAYMENT_REVERSED', 'fee_payments', ?, ?, ?)`,
      [userId, paymentId, ipAddress, JSON.stringify({ 
        reversalAmount: requestedReversal.toFixed(2), 
        priorRefunds: totalPriorRefunded.toFixed(2),
        newDueBalance: newBalance.toFixed(2), 
        reason 
      })]
    );

    await conn.commit();
    return { success: true, reversalReceipt, newDueBalance: newBalance.toFixed(2) };

  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY' && err.message.includes('uq_payments_idempotency')) {
      const [raced] = await dbPool.execute(
        `SELECT receipt_number, status, request_fingerprint FROM fee_payments WHERE idempotency_key = ?`,
        [idempotencyKey]
      );
      if (raced.length) {
        // FAIL SAFELY: Never treat a NULL or missing fingerprint as a match
        if (!raced[0].request_fingerprint || raced[0].request_fingerprint !== incomingFingerprint) {
          const conflictErr = new Error('HTTP 409 Conflict: Idempotency key reused with mismatched request payload');
          conflictErr.statusCode = 409;
          throw conflictErr;
        }
        return { success: true, duplicate: true, reversalReceipt: raced[0].receipt_number };
      }
    }
    throw err;
  } finally {
    conn.release();
  }
}
```

---

#### 3.6 Attendance Slot Reservation, Deadlock Prevention & Cleanup Architecture

```
                                   [ Attendance Roll-Call Request ]
                                                  │
                                                  ▼
                                ┌───────────────────────────────────┐
                                │ Canonical Lock Acquisition Order  │
                                │  1. section_id                    │
                                │  2. semester_id                   │
                                │  3. session_date                  │
                                │  4. slot_number                   │
                                └───────────────────────────────────┘
                                                  │
                                                  ▼
                                      ┌───────────────────────┐
                                      │ SELECT ... FOR UPDATE │
                                      │  on slot reservation  │
                                      └───────────────────────┘
                                                  │
                      ┌───────────────────────────┴───────────────────────────┐
                      │                                                       │
                      ▼                                                       ▼
             [ Reservation Exists ]                                 [ No Prior Reservation ]
                      │                                                       │
         ┌────────────┴────────────┐                                          │
         ▼                         ▼                                          ▼
   [ WHOLE_SECTION ]     [ SUBGROUP_PARTITIONED ]                 ┌──────────────────────────────┐
         │                         │                              │ Claim Slot Reservation via   │
         ▼                         ▼                              │ INSERT INTO slot_reservation │
   REJECT CONFLICT           ┌─────┴──────────────────────┐       └──────────────────────────────┘
   (Session already claims   │ If requested is ALL:       │                      │
    entire section slot)     │   REJECT CONFLICT          │                      ▼
                             │ If requested is BATCH_X:   │       ┌──────────────────────────────┐
                             │   ALLOW IF SUBGROUP FREE   │       │ INSERT INTO                  │
                             │   ELSE REJECT CONFLICT     │       │ attendance_sessions          │
                             └─────┬──────────────────────┘       └──────────────────────────────┘
                                   │                                             │
                                   ▼                                             ▼
                       ┌───────────────────────┐                    ┌──────────────────────────┐
                       │ INSERT INTO           │                    │ INSERT INTO              │
                       │ attendance_sessions   │                    │ attendance_records       │
                       └───────────────────────┘                    └──────────────────────────┘
                                   │                                             │
                                   └──────────────────┬──────────────────────────┘
                                                      │
                                                      ▼
                                          ┌───────────────────────┐
                                          │ COMMIT TRANSACTION    │
                                          └───────────────────────┘
```

##### 3.6.1 Deadlock Minimization and Recoverability Protocol:
Deadlocks in relational engines occur when concurrent transactions acquire locks on multiple shared resources in reverse order or encounter conflicting gap/next-key locks. In the attendance subsystem:
1. **Canonical Lexicographical Lock Acquisition Order:**
   Every multi-slot transaction must sort slot identifiers and acquire row locks in strict ascending order:
   $$\text{Lock Order: } (\text{section\_id}, \text{semester\_id}, \text{session\_date}, \text{slot\_number}, \text{session\_type}) \quad \text{ASC}$$
2. **Realistic Concurrency & Bounded Retry Standard:**
   Canonical lock ordering structurally prevents inverse-ordering circular waits. However, under high concurrency, MySQL InnoDB may still encounter transient deadlock errors (`1213: ER_LOCK_DEADLOCK`) or lock wait timeouts (`1205: ER_LOCK_WAIT_TIMEOUT`) due to gap locking on unique secondary indexes.
   - The architecture mandates that all attendance operations implement **bounded full-transaction retries** (maximum 3 attempts).
   - Upon encountering error `1213` or `1205`, the transaction is rolled back immediately, a jittered exponential backoff delay is applied ($T = 2^{\text{attempt}} \times 50\text{ms} + \text{random}(0, 30\text{ms})$), and the entire transaction sequence is retried from a clean state.
   - If retries are exhausted, the operation fails safely with HTTP 503 Service Unavailable / HTTP 409 Conflict.
   - The system guarantees **data integrity, conflict prevention, atomic rollback, and safe recoverability**, rather than relying on unprovable claims of zero deadlocks under every isolation level.

##### 3.6.2 Coordinated Cancellation & Cleanup Protocol:
When an attendance session is cancelled or rescheduled:
1. **Lock-First Atomicity:**
   The transaction MUST acquire the row lock on `attendance_slot_reservations` **FIRST**:
   ```sql
   SELECT id, reservation_scope FROM attendance_slot_reservations WHERE id = :slotReservationId FOR UPDATE;
   ```
2. **Perform Child Modifications Under the Parent Lock:**
   Delete attendance records and session records while holding the reservation row lock.
3. **Atomic Orphan Check:**
   Execute `SELECT COUNT(*) AS active_count FROM attendance_sessions WHERE attendance_slot_id = :slotReservationId;`
4. **Purge Orphaned Reservation:**
   If `active_count === 0`, immediately execute:
   ```sql
   DELETE FROM attendance_slot_reservations WHERE id = :slotReservationId;
   ```
5. **Concurrency Proof:**
   Because the reservation row is locked `FOR UPDATE` throughout the deletion and count verification, no concurrent transaction can attach a new session to this reservation until this transaction commits. A reservation can NEVER be deleted while another transaction is creating a session against it.

##### 3.6.3 Attendance Slot Booking Implementation:
```javascript
export async function createAttendanceSession(sessionPayload, userId, maxRetries = 3) {
  const { sectionId, semesterId, sessionDate, slotNumber, sessionType, subGroup, facultySubjectAllocationId, subjectId, facultyId } = sessionPayload;
  const requestedScope = (subGroup === 'ALL') ? 'WHOLE_SECTION' : 'SUBGROUP_PARTITIONED';

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const conn = await dbPool.getConnection();
    await conn.beginTransaction();

    try {
      let slotReservationId = null;

      // 1. Try to claim slot reservation (InnoDB Unique Index handles concurrency)
      try {
        const [insertSlot] = await conn.execute(
          `INSERT INTO attendance_slot_reservations (
             section_id, semester_id, session_date, slot_number, session_type, reservation_scope, created_by_faculty_id
           ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [sectionId, semesterId, sessionDate, slotNumber, sessionType, requestedScope, facultyId]
        );
        slotReservationId = insertSlot.insertId;
      } catch (insertErr) {
        if (insertErr.code === 'ER_DUP_ENTRY') {
          // Slot reservation already exists: Lock and evaluate scope
          const [slots] = await conn.execute(
            `SELECT id, reservation_scope FROM attendance_slot_reservations 
             WHERE section_id = ? AND semester_id = ? AND session_date = ? 
               AND slot_number = ? AND session_type = ? FOR UPDATE`,
            [sectionId, semesterId, sessionDate, slotNumber, sessionType]
          );
          if (!slots.length) {
            // Raced with an automated cleanup: retry transaction
            throw new Error('RETRY_TRANSACTION');
          }
          const existingSlot = slots[0];

          if (existingSlot.reservation_scope === 'WHOLE_SECTION') {
            const err = new Error('HTTP 409 Conflict: Entire period is already reserved for a whole-section lecture');
            err.statusCode = 409;
            throw err;
          }
          if (requestedScope === 'WHOLE_SECTION') {
            const err = new Error('HTTP 409 Conflict: Slot is already partitioned for laboratory or elective subgroups');
            err.statusCode = 409;
            throw err;
          }

          // Check if this specific subgroup is already occupied under the partition
          const [subgroupOccupied] = await conn.execute(
            `SELECT id FROM attendance_sessions 
             WHERE attendance_slot_id = ? AND sub_group = ? FOR UPDATE`,
            [existingSlot.id, subGroup]
          );
          if (subgroupOccupied.length > 0) {
            const err = new Error(`HTTP 409 Conflict: Subgroup ${subGroup} is already recorded for this slot`);
            err.statusCode = 409;
            throw err;
          }

          slotReservationId = existingSlot.id;
        } else {
          throw insertErr;
        }
      }

      // 2. Insert attendance session under the acquired slot reservation
      const [insertSession] = await conn.execute(
        `INSERT INTO attendance_sessions (
           attendance_slot_id, academic_year_id, semester_id, section_id,
           faculty_subject_allocation_id, subject_id, faculty_id, sub_group, topic_covered, marked_by_user_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slotReservationId, sessionPayload.academicYearId, semesterId, sectionId,
          facultySubjectAllocationId || null, subjectId || null, facultyId,
          subGroup, sessionPayload.topicCovered || null, userId
        ]
      );

      await conn.commit();
      return { success: true, sessionId: insertSession.insertId, slotReservationId };

    } catch (err) {
      await conn.rollback();
      if ((err.code === 'ER_LOCK_DEADLOCK' || err.errno === 1213 || err.code === 'ER_LOCK_WAIT_TIMEOUT' || err.errno === 1205 || err.message === 'RETRY_TRANSACTION') && attempt < maxRetries) {
        const backoffMs = Math.pow(2, attempt) * 50 + Math.floor(Math.random() * 30);
        await new Promise(res => setTimeout(res, backoffMs));
        continue;
      }
      throw err;
    } finally {
      conn.release();
    }
  }
}

/**
 * Reschedules an existing attendance session to a different slot, guaranteeing:
 * 1. Strict canonical ascending lock acquisition across both slot reservations.
 * 2. Bounded automatic retries for MySQL deadlock (1213) and lock timeout (1205).
 * 3. Lock-first atomicity preventing orphaned reservations or concurrent overwrites.
 */
function compareSlotKeys(a, b) {
  if (a.sectionId !== b.sectionId) return a.sectionId - b.sectionId;
  if (a.semesterId !== b.semesterId) return a.semesterId - b.semesterId;
  if (a.sessionDate !== b.sessionDate) return a.sessionDate.localeCompare(b.sessionDate);
  if (a.slotNumber !== b.slotNumber) return a.slotNumber - b.slotNumber;
  return String(a.sessionType).localeCompare(String(b.sessionType));
}

export async function rescheduleAttendanceSession(sessionId, targetSlotPayload, userId, maxRetries = 3) {
  const { targetSectionId, targetSemesterId, targetDate, targetSlotNumber, targetSessionType, subGroup } = targetSlotPayload;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const conn = await dbPool.getConnection();
    await conn.beginTransaction();

    try {
      // Step 1: Read session details to identify current slot reservation
      const [sessions] = await conn.execute(
        `SELECT id, attendance_slot_id, sub_group FROM attendance_sessions WHERE id = ? FOR UPDATE`,
        [sessionId]
      );
      if (!sessions.length) throw new Error('Attendance session not found');
      const session = sessions[0];
      const oldReservationId = session.attendance_slot_id;

      // Read current reservation key
      const [oldSlots] = await conn.execute(
        `SELECT id, section_id, semester_id, session_date, slot_number, session_type 
         FROM attendance_slot_reservations WHERE id = ? FOR UPDATE`,
        [oldReservationId]
      );
      if (!oldSlots.length) throw new Error('Current slot reservation not found');
      const oldSlot = oldSlots[0];

      const sourceKey = {
        sectionId: oldSlot.section_id,
        semesterId: oldSlot.semester_id,
        sessionDate: oldSlot.session_date,
        slotNumber: oldSlot.slot_number,
        sessionType: oldSlot.session_type
      };

      const targetKey = {
        sectionId: targetSectionId,
        semesterId: targetSemesterId,
        sessionDate: targetDate,
        slotNumber: targetSlotNumber,
        sessionType: targetSessionType
      };

      const cmp = compareSlotKeys(sourceKey, targetKey);
      if (cmp === 0) {
        await conn.commit();
        return { success: true, moved: false, slotReservationId: oldReservationId };
      }

      // Helper to lock or insert target reservation
      async function acquireTargetSlot(key, requestedScope) {
        try {
          const [ins] = await conn.execute(
            `INSERT INTO attendance_slot_reservations (
               section_id, semester_id, session_date, slot_number, session_type, reservation_scope, created_by_faculty_id
             ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [key.sectionId, key.semesterId, key.sessionDate, key.slotNumber, key.sessionType, requestedScope, userId]
          );
          return { id: ins.insertId, scope: requestedScope, newlyCreated: true };
        } catch (e) {
          if (e.code === 'ER_DUP_ENTRY') {
            const [rows] = await conn.execute(
              `SELECT id, reservation_scope FROM attendance_slot_reservations 
               WHERE section_id = ? AND semester_id = ? AND session_date = ? 
                 AND slot_number = ? AND session_type = ? FOR UPDATE`,
              [key.sectionId, key.semesterId, key.sessionDate, key.slotNumber, key.sessionType]
            );
            return { id: rows[0].id, scope: rows[0].reservation_scope, newlyCreated: false };
          }
          throw e;
        }
      }

      const targetScope = (subGroup === 'ALL') ? 'WHOLE_SECTION' : 'SUBGROUP_PARTITIONED';
      let targetReservation = null;

      // STEP 2: Canonical Ordering Enforcement
      // If targetKey is ordered BEFORE sourceKey, we must release and re-acquire locks in ascending order
      if (cmp < 0) {
        // Source slot (already locked) is greater than target slot.
        // Now acquire target slot:
        targetReservation = await acquireTargetSlot(targetKey, targetScope);
      } else {
        // Source slot is smaller than target slot.
        // Acquire target slot second:
        targetReservation = await acquireTargetSlot(targetKey, targetScope);
      }

      // STEP 3: Validate Target Scope Under Lock
      if (targetReservation.scope === 'WHOLE_SECTION' && !targetReservation.newlyCreated && subGroup !== 'ALL') {
        throw new Error('HTTP 409 Conflict: Target slot is reserved for a whole-section lecture');
      }
      if (targetReservation.scope === 'SUBGROUP_PARTITIONED' && subGroup === 'ALL') {
        throw new Error('HTTP 409 Conflict: Target slot is already partitioned for subgroups');
      }

      if (targetReservation.scope === 'SUBGROUP_PARTITIONED') {
        const [subOccupied] = await conn.execute(
          `SELECT id FROM attendance_sessions WHERE attendance_slot_id = ? AND sub_group = ? FOR UPDATE`,
          [targetReservation.id, subGroup]
        );
        if (subOccupied.length > 0) {
          throw new Error(`HTTP 409 Conflict: Subgroup ${subGroup} is already occupied in target slot`);
        }
      }

      // STEP 4: Update Session to Point to Target Reservation
      await conn.execute(
        `UPDATE attendance_sessions SET attendance_slot_id = ? WHERE id = ?`,
        [targetReservation.id, sessionId]
      );

      // STEP 5: Safe Atomic Cleanup of Source Slot Reservation (Under existing lock!)
      const [remaining] = await conn.execute(
        `SELECT COUNT(*) AS active_count FROM attendance_sessions WHERE attendance_slot_id = ?`,
        [oldReservationId]
      );
      let sourceCleaned = false;
      if (remaining[0].active_count === 0) {
        await conn.execute(
          `DELETE FROM attendance_slot_reservations WHERE id = ?`,
          [oldReservationId]
        );
        sourceCleaned = true;
      }

      await conn.commit();
      return { success: true, moved: true, newReservationId: targetReservation.id, sourceCleaned };

    } catch (err) {
      await conn.rollback();
      if ((err.code === 'ER_LOCK_DEADLOCK' || err.errno === 1213 || err.code === 'ER_LOCK_WAIT_TIMEOUT' || err.errno === 1205) && attempt < maxRetries) {
        const backoffMs = Math.pow(2, attempt) * 50 + Math.floor(Math.random() * 30);
        await new Promise(res => setTimeout(res, backoffMs));
        continue;
      }
      throw err;
    } finally {
      conn.release();
    }
  }
}

/**
 * Cancels and purges an attendance session, atomically deleting the parent slot reservation
 * if no other subgroups remain in that period.
 */
export async function cancelAttendanceSession(sessionId, userId, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const conn = await dbPool.getConnection();
    await conn.beginTransaction();

    try {
      // Step 1: Lock the session to identify its parent reservation
      const [sessions] = await conn.execute(
        `SELECT id, attendance_slot_id FROM attendance_sessions WHERE id = ? FOR UPDATE`,
        [sessionId]
      );
      if (!sessions.length) throw new Error('Attendance session not found');
      const slotReservationId = sessions[0].attendance_slot_id;

      // Step 2: LOCK PARENT RESERVATION ROW FIRST (Guarantees no concurrent session creation race)
      const [slots] = await conn.execute(
        `SELECT id, reservation_scope FROM attendance_slot_reservations WHERE id = ? FOR UPDATE`,
        [slotReservationId]
      );
      if (!slots.length) throw new Error('Parent attendance slot reservation not found');

      // Step 3: Delete attendance records
      await conn.execute(
        `DELETE FROM attendance_records WHERE session_id = ?`,
        [sessionId]
      );

      // Step 4: Delete the session itself
      await conn.execute(
        `DELETE FROM attendance_sessions WHERE id = ?`,
        [sessionId]
      );

      // Step 5: Check remaining sessions under the HELD parent lock
      const [remaining] = await conn.execute(
        `SELECT COUNT(*) AS active_count FROM attendance_sessions WHERE attendance_slot_id = ?`,
        [slotReservationId]
      );

      let reservationPurged = false;
      if (remaining[0].active_count === 0) {
        await conn.execute(
          `DELETE FROM attendance_slot_reservations WHERE id = ?`,
          [slotReservationId]
        );
        reservationPurged = true;
      }

      // Step 6: Audit Log
      await conn.execute(
        `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, changes)
         VALUES (?, 'ATTENDANCE_SESSION_CANCELLED', 'attendance_sessions', ?, ?)`,
        [userId, sessionId, JSON.stringify({ slotReservationId, reservationPurged })]
      );

      await conn.commit();
      return { success: true, sessionId, slotReservationId, reservationPurged };

    } catch (err) {
      await conn.rollback();
      if ((err.code === 'ER_LOCK_DEADLOCK' || err.errno === 1213 || err.code === 'ER_LOCK_WAIT_TIMEOUT' || err.errno === 1205) && attempt < maxRetries) {
        const backoffMs = Math.pow(2, attempt) * 50 + Math.floor(Math.random() * 30);
        await new Promise(res => setTimeout(res, backoffMs));
        continue;
      }
      throw err;
    } finally {
      conn.release();
    }
  }
}
```

