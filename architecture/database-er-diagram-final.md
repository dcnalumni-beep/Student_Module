# Student Module – AI-Powered Student Management System
## Document 5: Complete Database Entity-Relationship (ER) Diagram (Final Audited 42-Table Architecture)

---

### 1. Database Identification & Architecture Baseline

- **Official Database Name:** `studentmodule_db`
- **Official System Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**).
- **Target Storage Engine:** `ENGINE = InnoDB` (mandatory for ACID compliance, row-level locking, and foreign key integrity).
- **Target MySQL Server Version:** **UNVERIFIED**.
  > [!IMPORTANT]
  > Client/Workbench tool versions (e.g., 26.10.x) must not be assumed to be the actual MySQL Server engine version.
  > Prior to Phase 2 physical DDL deployment, the developer must run `SELECT VERSION();` on the target server.
  > Target database compatibility: **MySQL Community Server 8.0+ / 8.4 LTS / 9.x**.
- **Charset & Collation:** `CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci` (multilingual support for names, accents, and UTF-8 characters).
- **Normalization Standard:** Third Normal Form (3NF) strictly adhered to across all operational modules.
- **Total Tables:** Exactly **42 tables** (41 baseline tables + 1 concurrency-safe `attendance_slot_reservations` coordination entity).
- **Concurrency Isolation Standard:** ANSI/ISO SQL `READ COMMITTED` or `REPEATABLE READ` with explicit pessimistic row-level locking (`SELECT ... FOR UPDATE`) across all financial, enrollment, and attendance reservation transactions.

---

### 2. Comprehensive Visual Entity-Relationship Diagram (Mermaid)

The following Mermaid ER diagram provides the complete, authoritative visual representation of `studentmodule_db`. It depicts all 42 relational entities, their primary keys (`PK`), foreign keys (`FK`), unique constraints (`UK`), structural attributes, and cardinalities.

```mermaid
erDiagram
    %% ==========================================
    %% 1. IDENTITY, ACCESS CONTROL & SESSIONS
    %% ==========================================
    ROLES {
        int id PK
        varchar code UK
        varchar name
        varchar description
    }

    PERMISSIONS {
        int id PK
        varchar module
        varchar action
        varchar code UK
    }

    ROLE_PERMISSIONS {
        int role_id PK,FK
        int permission_id PK,FK
    }

    USERS {
        bigint id PK
        int role_id FK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        varchar phone_number
        enum status
        timestamp deleted_at
    }

    USER_SESSIONS {
        varchar session_id PK
        bigint user_id FK
        int expires
        mediumtext data
    }

    ROLES ||--o{ USERS : "assigned to"
    ROLES ||--o{ ROLE_PERMISSIONS : "allocated"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "granted"
    USERS ||--o{ USER_SESSIONS : "authenticates"

    %% ==========================================
    %% 2. INSTITUTIONAL HIERARCHY
    %% ==========================================
    DEPARTMENTS {
        int id PK
        varchar code UK
        varchar name
        bigint hod_user_id FK
        enum status
        timestamp deleted_at
    }

    COURSES {
        int id PK
        int department_id FK
        varchar code UK
        varchar name
        tinyint duration_years
        tinyint total_semesters
        enum degree_level
        timestamp deleted_at
    }

    ACADEMIC_YEARS {
        int id PK
        varchar code UK
        date start_date
        date end_date
        boolean is_current
    }

    SEMESTERS {
        int id PK
        int academic_year_id FK
        int course_id FK
        tinyint semester_number
        enum type
        enum status
    }

    BATCHES {
        int id PK
        int course_id FK
        varchar name
        year admission_year
        year graduation_year
        int current_semester_id FK
    }

    SECTIONS {
        int id PK
        int batch_id FK
        varchar name
        smallint capacity
    }

    DEPARTMENTS ||--o{ COURSES : "offers"
    USERS ||--o| DEPARTMENTS : "heads (HOD)"
    ACADEMIC_YEARS ||--o{ SEMESTERS : "schedules"
    COURSES ||--o{ SEMESTERS : "defines"
    COURSES ||--o{ BATCHES : "enrolls"
    BATCHES ||--o{ SECTIONS : "subdivides"

    %% ==========================================
    %% 3. STUDENTS, PROGRESSION & PARENTS
    %% ==========================================
    STUDENTS {
        bigint id PK
        bigint user_id UK,FK
        int department_id FK
        int course_id FK
        int batch_id FK
        varchar registration_number UK
        date admission_date
        date date_of_birth
        enum admission_status
        timestamp deleted_at
    }

    STUDENT_SEMESTER_ENROLLMENTS {
        bigint id PK
        bigint student_id FK
        int academic_year_id FK
        int semester_id FK
        int section_id FK
        varchar roll_number
        tinyint attempt_number
        enum enrollment_status
        boolean is_current
        bigint current_student_id UK
        timestamp promoted_at
    }

    PARENTS {
        bigint id PK
        bigint user_id UK,FK
        varchar first_name
        varchar last_name
        varchar phone_number
        varchar email
        decimal annual_income
        timestamp deleted_at
    }

    STUDENT_PARENT_RELATIONS {
        bigint id PK
        bigint student_id FK
        bigint parent_id FK
        enum relationship_type
        boolean is_primary_contact
        boolean can_access_portal
        tinyint emergency_priority
    }

    USERS ||--o| STUDENTS : "is student user"
    DEPARTMENTS ||--o{ STUDENTS : "department"
    COURSES ||--o{ STUDENTS : "degree program"
    BATCHES ||--o{ STUDENTS : "cohort"
    STUDENTS ||--o{ STUDENT_SEMESTER_ENROLLMENTS : "progresses through"
    SEMESTERS ||--o{ STUDENT_SEMESTER_ENROLLMENTS : "enrolled term"
    SECTIONS ||--o{ STUDENT_SEMESTER_ENROLLMENTS : "enrolled section"
    ACADEMIC_YEARS ||--o{ STUDENT_SEMESTER_ENROLLMENTS : "academic year"

    USERS ||--o| PARENTS : "is parent user"
    STUDENTS ||--o{ STUDENT_PARENT_RELATIONS : "has guardians"
    PARENTS ||--o{ STUDENT_PARENT_RELATIONS : "guardian of"

    %% ==========================================
    %% 4. FACULTY & WORKLOAD
    %% ==========================================
    FACULTY {
        bigint id PK
        bigint user_id UK,FK
        varchar employee_id UK
        varchar designation
        varchar qualification
        date joining_date
        enum status
        timestamp deleted_at
    }

    FACULTY_DEPARTMENT_ALLOCATIONS {
        bigint id PK
        bigint faculty_id FK
        int department_id FK
        boolean is_primary
    }

    USERS ||--o| FACULTY : "is faculty user"
    FACULTY ||--o{ FACULTY_DEPARTMENT_ALLOCATIONS : "staffs"
    DEPARTMENTS ||--o{ FACULTY_DEPARTMENT_ALLOCATIONS : "allocated"

    %% ==========================================
    %% 5. SUBJECTS, ALLOCATIONS & TIMETABLE
    %% ==========================================
    SUBJECTS {
        int id PK
        int department_id FK
        int course_id FK
        varchar code UK
        varchar name
        tinyint semester_number
        decimal credits
        enum type
        timestamp deleted_at
    }

    FACULTY_SUBJECT_ALLOCATIONS {
        bigint id PK
        bigint faculty_id FK
        int subject_id FK
        int semester_id FK
        int section_id FK
        boolean is_coordinator
    }

    TIMETABLES {
        bigint id PK
        int academic_year_id FK
        int semester_id FK
        int section_id FK
        varchar version_code
        date effective_from
        date effective_to
        enum status
    }

    TIMETABLE_SLOTS {
        bigint id PK
        bigint timetable_id FK
        bigint faculty_subject_allocation_id FK
        int subject_id FK
        bigint faculty_id FK
        enum day_of_week
        time start_time
        time end_time
        varchar room_number
    }

    DEPARTMENTS ||--o{ SUBJECTS : "curriculum"
    COURSES ||--o{ SUBJECTS : "syllabus"
    FACULTY ||--o{ FACULTY_SUBJECT_ALLOCATIONS : "teaches"
    SUBJECTS ||--o{ FACULTY_SUBJECT_ALLOCATIONS : "allocated to"
    SEMESTERS ||--o{ FACULTY_SUBJECT_ALLOCATIONS : "offered in"
    SECTIONS ||--o{ FACULTY_SUBJECT_ALLOCATIONS : "assigned to"

    ACADEMIC_YEARS ||--o{ TIMETABLES : "scheduled year"
    SEMESTERS ||--o{ TIMETABLES : "scheduled term"
    SECTIONS ||--o{ TIMETABLES : "scheduled section"
    TIMETABLES ||--o{ TIMETABLE_SLOTS : "contains"
    FACULTY_SUBJECT_ALLOCATIONS ||--o{ TIMETABLE_SLOTS : "timetabled"
    SUBJECTS ||--o{ TIMETABLE_SLOTS : "class for"
    FACULTY ||--o{ TIMETABLE_SLOTS : "conducts"

    %% ==========================================
    %% 6. ATTENDANCE SUBSYSTEM (42 TABLES INCL. RESERVATIONS)
    %% ==========================================
    ATTENDANCE_SLOT_RESERVATIONS {
        bigint id PK
        int section_id FK
        int semester_id FK
        date session_date
        tinyint slot_number
        enum session_type
        enum reservation_scope
        bigint created_by_faculty_id FK
    }

    ATTENDANCE_SESSIONS {
        bigint id PK
        bigint attendance_slot_id FK
        int academic_year_id FK
        int semester_id FK
        int section_id FK
        bigint faculty_subject_allocation_id FK
        int subject_id FK
        bigint faculty_id FK
        bigint timetable_slot_id FK
        varchar sub_group UK
        varchar topic_covered
        bigint marked_by_user_id FK
    }

    ATTENDANCE_RECORDS {
        bigint id PK
        bigint session_id FK
        bigint student_id FK
        enum status
        varchar remarks
    }

    SECTIONS ||--o{ ATTENDANCE_SLOT_RESERVATIONS : "locks slot"
    SEMESTERS ||--o{ ATTENDANCE_SLOT_RESERVATIONS : "locks term slot"
    FACULTY ||--o{ ATTENDANCE_SLOT_RESERVATIONS : "claimed by"
    ATTENDANCE_SLOT_RESERVATIONS ||--o{ ATTENDANCE_SESSIONS : "serializes execution"

    ACADEMIC_YEARS ||--o{ ATTENDANCE_SESSIONS : "academic year"
    SEMESTERS ||--o{ ATTENDANCE_SESSIONS : "academic term"
    SECTIONS ||--o{ ATTENDANCE_SESSIONS : "attendance for"
    FACULTY_SUBJECT_ALLOCATIONS ||--o{ ATTENDANCE_SESSIONS : "conducts roll-call"
    SUBJECTS ||--o{ ATTENDANCE_SESSIONS : "subject"
    FACULTY ||--o{ ATTENDANCE_SESSIONS : "marked by"
    TIMETABLE_SLOTS ||--o{ ATTENDANCE_SESSIONS : "scheduled slot"
    ATTENDANCE_SESSIONS ||--o{ ATTENDANCE_RECORDS : "records"
    STUDENTS ||--o{ ATTENDANCE_RECORDS : "recorded status"

    %% ==========================================
    %% 7. EXAMINATIONS & MARKS
    %% ==========================================
    EXAMINATIONS {
        int id PK
        int academic_year_id FK
        int semester_id FK
        varchar name
        enum type
        enum status
        timestamp deleted_at
    }

    EXAMINATION_SCHEDULES {
        bigint id PK
        int examination_id FK
        int subject_id FK
        date exam_date
        decimal max_marks
        decimal passing_marks
    }

    MARKS {
        bigint id PK
        bigint examination_schedule_id FK
        bigint student_id FK
        decimal marks_obtained
        boolean is_absent
        varchar grade_letter
        decimal grade_point
    }

    EXAMINATIONS ||--o{ EXAMINATION_SCHEDULES : "schedules"
    SUBJECTS ||--o{ EXAMINATION_SCHEDULES : "examined"
    EXAMINATION_SCHEDULES ||--o{ MARKS : "graded in"
    STUDENTS ||--o{ MARKS : "scores"

    %% ==========================================
    %% 8. ASSIGNMENTS & SUBMISSIONS
    %% ==========================================
    ASSIGNMENTS {
        bigint id PK
        int subject_id FK
        bigint faculty_id FK
        int section_id FK
        varchar title
        datetime due_date
        smallint max_marks
        timestamp deleted_at
    }

    SUBMISSIONS {
        bigint id PK
        bigint assignment_id FK
        bigint student_id FK
        datetime submission_date
        varchar file_path
        decimal marks_awarded
        enum status
    }

    ASSIGNMENTS ||--o{ SUBMISSIONS : "receives"
    STUDENTS ||--o{ SUBMISSIONS : "submits"
    FACULTY ||--o{ ASSIGNMENTS : "publishes"

    %% ==========================================
    %% 9. FEES & FINANCIAL LEDGER
    %% ==========================================
    FEE_STRUCTURES {
        int id PK
        int course_id FK
        int academic_year_id FK
        int semester_id FK
        enum fee_period_type
        int fee_term_key UK
        enum quota_category
        decimal total_fee
    }

    STUDENT_FEE_DUES {
        bigint id PK
        bigint student_id FK
        int fee_structure_id FK
        int academic_year_id FK
        int semester_id FK
        decimal net_payable
        decimal paid_amount
        decimal balance_amount
        enum status
    }

    FEE_PAYMENTS {
        bigint id PK
        bigint student_fee_due_id FK
        bigint parent_payment_id FK
        varchar idempotency_key UK
        char request_fingerprint
        varchar receipt_number UK
        enum transaction_type
        decimal amount
        datetime payment_date
        enum payment_mode
        enum status
    }

    COURSES ||--o{ FEE_STRUCTURES : "costed"
    ACADEMIC_YEARS ||--o{ FEE_STRUCTURES : "applicable year"
    SEMESTERS ||--o{ FEE_STRUCTURES : "applicable term"
    FEE_STRUCTURES ||--o{ STUDENT_FEE_DUES : "assessed"
    STUDENTS ||--o{ STUDENT_FEE_DUES : "owes"
    STUDENT_FEE_DUES ||--o{ FEE_PAYMENTS : "paid via"
    FEE_PAYMENTS ||--o{ FEE_PAYMENTS : "reverses/refunds"

    %% ==========================================
    %% 10. LIBRARY & DOCUMENTS
    %% ==========================================
    LIBRARY_BOOKS {
        int id PK
        varchar isbn UK
        varchar title
        varchar author
        smallint available_copies
        timestamp deleted_at
    }

    LIBRARY_TRANSACTIONS {
        bigint id PK
        int book_id FK
        bigint user_id FK
        date due_date
        date returned_date
        enum status
    }

    STUDENT_DOCUMENTS {
        bigint id PK
        bigint student_id FK
        enum document_type
        varchar file_path
        enum verification_status
    }

    LIBRARY_BOOKS ||--o{ LIBRARY_TRANSACTIONS : "borrowed"
    USERS ||--o{ LIBRARY_TRANSACTIONS : "borrows"
    STUDENTS ||--o{ STUDENT_DOCUMENTS : "archives"

    %% ==========================================
    %% 11. NOTIFICATIONS & AUDITING
    %% ==========================================
    NOTIFICATIONS {
        bigint id PK
        bigint sender_user_id FK
        varchar title
        text message
        enum type
        enum priority
        timestamp created_at
    }

    NOTIFICATION_RECIPIENTS {
        bigint id PK
        bigint notification_id FK
        bigint recipient_user_id FK
        boolean is_read
        timestamp read_at
    }

    AUDIT_LOGS {
        bigint id PK
        bigint user_id FK
        varchar action
        varchar entity_type
        varchar ip_address
        json changes
    }

    USERS ||--o{ NOTIFICATIONS : "dispatches"
    NOTIFICATIONS ||--o{ NOTIFICATION_RECIPIENTS : "broadcasts to"
    USERS ||--o{ NOTIFICATION_RECIPIENTS : "receives"
    USERS ||--o{ AUDIT_LOGS : "performed by"

    %% ==========================================
    %% 12. AI SUBSYSTEM
    %% ==========================================
    AI_CHAT_SESSIONS {
        bigint id PK
        bigint student_id FK
        varchar title
    }

    AI_CHAT_MESSAGES {
        bigint id PK
        bigint session_id FK
        enum sender_type
        text message_text
    }

    AI_STUDY_PLANS {
        bigint id PK
        bigint student_id FK
        int examination_id FK
        json plan_data
        enum status
    }

    AI_PERFORMANCE_INSIGHTS {
        bigint id PK
        bigint student_id FK
        int subject_id FK
        enum risk_level
        decimal attendance_percentage
        text recommendation_text
    }

    STUDENTS ||--o{ AI_CHAT_SESSIONS : "chats"
    AI_CHAT_SESSIONS ||--o{ AI_CHAT_MESSAGES : "contains"
    STUDENTS ||--o{ AI_STUDY_PLANS : "guided by"
    STUDENTS ||--o{ AI_PERFORMANCE_INSIGHTS : "analyzed"
```

---

### 3. Detailed Relationship Integrity & Referential Action Rules

The following table defines the exact referential integrity constraints (`FOREIGN KEY ... REFERENCES`) across all parent-child entity boundaries, specifying both `ON DELETE` and `ON UPDATE` actions along with the concrete institutional justification:

| # | Parent Table | Child Table | Foreign Key Column(s) | Cardinality | On Delete | On Update | Institutional Policy & Architectural Justification |
| :- | :--- | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `roles` | `users` | `role_id` | 1 : N | `RESTRICT` | `CASCADE` | System roles cannot be dropped if active user accounts are assigned to them. |
| 2 | `roles` | `role_permissions` | `role_id` | 1 : N | `CASCADE` | `CASCADE` | Revoking or dropping a system role automatically cascades to its junction mapping. |
| 3 | `permissions` | `role_permissions` | `permission_id` | 1 : N | `CASCADE` | `CASCADE` | Purging a permission code automatically cleanses privilege mappings. |
| 4 | `users` | `user_sessions` | `user_id` | 1 : N | `CASCADE` | `CASCADE` | Terminating or deleting a user immediately invalidates and removes all active session tokens. |
| 5 | `users` | `departments` | `hod_user_id` | 1 : 1 | `SET NULL` | `CASCADE` | Deleting or transferring an HOD user unassigns the department chair without deleting the academic department. |
| 6 | `departments` | `courses` | `department_id` | 1 : N | `RESTRICT` | `CASCADE` | An academic department cannot be deleted if active degree programs (`courses`) are linked. |
| 7 | `academic_years` | `semesters` | `academic_year_id` | 1 : N | `RESTRICT` | `CASCADE` | An academic year calendar cannot be dropped if term periods exist. |
| 8 | `courses` | `semesters` | `course_id` | 1 : N | `RESTRICT` | `CASCADE` | Degree programs cannot be deleted while active semester terms exist. |
| 9 | `courses` | `batches` | `course_id` | 1 : N | `RESTRICT` | `CASCADE` | Degree programs cannot be deleted if cohorts (`batches`) are enrolled. |
| 10 | `semesters` | `batches` | `current_semester_id` | 1 : N | `SET NULL` | `CASCADE` | If a semester concludes or is archived, the batch's current pointer can be temporarily reset. |
| 11 | `batches` | `sections` | `batch_id` | 1 : N | `CASCADE` | `CASCADE` | Sections are structural subdivisions of a cohort; archiving a batch cascades to its sections. |
| 12 | `users` | `students` | `user_id` | 1 : 1 | `RESTRICT` | `CASCADE` | Student user accounts cannot be deleted directly; soft deletion (`deleted_at`) is mandatory to preserve institutional records. |
| 13 | `departments` | `students` | `department_id` | 1 : N | `RESTRICT` | `CASCADE` | Academic departments cannot be dropped if students are currently registered under them. |
| 14 | `courses` | `students` | `course_id` | 1 : N | `RESTRICT` | `CASCADE` | Degree courses cannot be dropped while student records exist. |
| 15 | `batches` | `students` | `batch_id` | 1 : N | `RESTRICT` | `CASCADE` | Student cohort records cannot be deleted if students belong to them. |
| 16 | `students` | `student_semester_enrollments` | `student_id` | 1 : N | `RESTRICT` | `CASCADE` | Historical semester enrollment progression records cannot be dropped. |
| 17 | `academic_years` | `student_semester_enrollments` | `academic_year_id` | 1 : N | `RESTRICT` | `CASCADE` | Academic year records cannot be deleted if progression records exist. |
| 18 | `semesters` | `student_semester_enrollments` | `semester_id` | 1 : N | `RESTRICT` | `CASCADE` | Semester entities cannot be deleted if student enrollments are attached. |
| 19 | `sections` | `student_semester_enrollments` | `section_id` | 1 : N | `RESTRICT` | `CASCADE` | Sections cannot be deleted while students are actively enrolled in them. |
| 20 | `users` | `parents` | `user_id` | 1 : 1 | `SET NULL` | `CASCADE` | Deleting a parent portal account detaches login credentials without destroying the demographic guardian record. |
| 21 | `students` | `student_parent_relations` | `student_id` | 1 : N | `RESTRICT` | `CASCADE` | Student guardian relationships cannot be purged while student profile exists. |
| 22 | `parents` | `student_parent_relations` | `parent_id` | 1 : N | `CASCADE` | `CASCADE` | If a parent record is purged administratively, associated link rows cascade. |
| 23 | `users` | `faculty` | `user_id` | 1 : 1 | `RESTRICT` | `CASCADE` | Faculty accounts cannot be hard-deleted; status transitions to `'RELIEVED'` or soft-deleted. |
| 24 | `faculty` | `faculty_department_allocations` | `faculty_id` | 1 : N | `CASCADE` | `CASCADE` | Faculty department staffing links cascade upon faculty entity removal. |
| 25 | `departments` | `faculty_department_allocations` | `department_id` | 1 : N | `RESTRICT` | `CASCADE` | Departments cannot be deleted if faculty are actively assigned. |
| 26 | `departments` | `subjects` | `department_id` | 1 : N | `RESTRICT` | `CASCADE` | Departments cannot be dropped if curriculum subjects belong to them. |
| 27 | `courses` | `subjects` | `course_id` | 1 : N | `RESTRICT` | `CASCADE` | Degree courses cannot be dropped while syllabus subjects exist. |
| 28 | `faculty` | `faculty_subject_allocations` | `faculty_id` | 1 : N | `RESTRICT` | `CASCADE` | Faculty cannot be deleted while assigned to active teaching allocations. |
| 29 | `subjects` | `faculty_subject_allocations` | `subject_id` | 1 : N | `RESTRICT` | `CASCADE` | Subjects cannot be deleted while assigned to faculty. |
| 30 | `semesters` | `faculty_subject_allocations` | `semester_id` | 1 : N | `RESTRICT` | `CASCADE` | Semesters cannot be deleted while active allocations exist. |
| 31 | `sections` | `faculty_subject_allocations` | `section_id` | 1 : N | `RESTRICT` | `CASCADE` | Sections cannot be deleted while subject teaching allocations exist. |
| 32 | `timetables` | `timetable_slots` | `timetable_id` | 1 : N | `CASCADE` | `CASCADE` | Weekly timetable slots are weak entities of the timetable schedule and cascade upon timetable replacement. |
| 33 | `sections` | `attendance_slot_reservations` | `section_id` | 1 : N | `RESTRICT` | `CASCADE` | Sections with recorded slot reservations cannot be dropped. |
| 34 | `semesters` | `attendance_slot_reservations` | `semester_id` | 1 : N | `RESTRICT` | `CASCADE` | Semesters with slot reservations cannot be dropped. |
| 35 | `faculty` | `attendance_slot_reservations` | `created_by_faculty_id` | 1 : N | `RESTRICT` | `CASCADE` | Faculty who claimed slot reservations cannot be deleted. |
| 36 | `attendance_slot_reservations` | `attendance_sessions` | `attendance_slot_id` | 1 : N | `RESTRICT` | `CASCADE` | Reservations cannot be deleted while child roll-call attendance sessions reference them. |
| 37 | `faculty_subject_allocations` | `attendance_sessions` | `faculty_subject_allocation_id` | 1 : N | `RESTRICT` | `CASCADE` | Teaching allocations cannot be dropped once roll-call attendance has been logged. |
| 38 | `subjects` | `attendance_sessions` | `subject_id` | 1 : N | `RESTRICT` | `CASCADE` | Subjects cannot be deleted if attendance sessions have been conducted. |
| 39 | `attendance_sessions` | `attendance_records` | `session_id` | 1 : N | `RESTRICT` | `CASCADE` | Hard deletion of attendance sessions is forbidden to prevent orphaning or destroying student attendance records. |
| 40 | `students` | `attendance_records` | `student_id` | 1 : N | `RESTRICT` | `CASCADE` | Student attendance records cannot be deleted; student profiles are permanent historical records. |
| 41 | `examinations` | `examination_schedules` | `examination_id` | 1 : N | `RESTRICT` | `CASCADE` | Examination events cannot be dropped while papers are scheduled. |
| 42 | `subjects` | `examination_schedules` | `subject_id` | 1 : N | `RESTRICT` | `CASCADE` | Subjects cannot be deleted if exam schedules exist for them. |
| 43 | `examination_schedules` | `marks` | `examination_schedule_id` | 1 : N | `RESTRICT` | `CASCADE` | Exam schedules cannot be deleted once student grades have been entered. |
| 44 | `students` | `marks` | `student_id` | 1 : N | `RESTRICT` | `CASCADE` | Student grade and mark records cannot be dropped. |
| 45 | `assignments` | `submissions` | `assignment_id` | 1 : N | `RESTRICT` | `CASCADE` | Assignments cannot be deleted after students have uploaded course submissions. |
| 46 | `students` | `submissions` | `student_id` | 1 : N | `RESTRICT` | `CASCADE` | Student homework submissions cannot be dropped. |
| 47 | `courses` | `fee_structures` | `course_id` | 1 : N | `RESTRICT` | `CASCADE` | Degree courses cannot be deleted while billing fee structures exist. |
| 48 | `academic_years` | `fee_structures` | `academic_year_id` | 1 : N | `RESTRICT` | `CASCADE` | Academic years cannot be dropped while fee schedules are defined. |
| 49 | `fee_structures` | `student_fee_dues` | `fee_structure_id` | 1 : N | `RESTRICT` | `CASCADE` | Fee structures cannot be deleted once student fee dues have been generated. |
| 50 | `students` | `student_fee_dues` | `student_id` | 1 : N | `RESTRICT` | `CASCADE` | Financial ledgers cannot be deleted while student accounts exist. |
| 51 | `student_fee_dues` | `fee_payments` | `student_fee_due_id` | 1 : N | `RESTRICT` | `CASCADE` | Institutional accounting ledger: fee dues with financial transactions cannot be deleted. |
| 52 | `fee_payments` | `fee_payments` | `parent_payment_id` | 1 : N | `RESTRICT` | `CASCADE` | An original payment referenced by compensating refunds or reversals cannot be deleted. Parent payment permanently retains `status = 'SUCCESS'`. Refunds and reversals draw from the unified Available Reclaimable Pool, preventing negative balance underflows. Chargebacks exceeding available pool are treated as external banking deficits and never duplicate academic fee dues. Protected by canonical request fingerprinting. |
| 53 | `library_books` | `library_transactions` | `book_id` | 1 : N | `RESTRICT` | `CASCADE` | Books cannot be removed from inventory if transaction circulation history exists. |
| 54 | `users` | `library_transactions` | `user_id` | 1 : N | `RESTRICT` | `CASCADE` | Borrowing history cannot be dropped if user exists. |
| 55 | `students` | `student_documents` | `student_id` | 1 : N | `CASCADE` | `CASCADE` | If a student profile is purged, verified institutional documents cascade. |
| 56 | `users` | `notifications` | `sender_user_id` | 1 : N | `SET NULL` | `CASCADE` | Deleting a sender user account preserves the dispatched announcement. |
| 57 | `notifications` | `notification_recipients` | `notification_id` | 1 : N | `CASCADE` | `CASCADE` | Deleting an announcement purges individual inbox read receipts. |
| 58 | `users` | `notification_recipients` | `recipient_user_id` | 1 : N | `CASCADE` | `CASCADE` | Purging a user removes unread inbox message rows. |
| 59 | `users` | `audit_logs` | `user_id` | 1 : N | `SET NULL` | `CASCADE` | Immutable audit trail: deleting a user preserves historical audit log rows with `user_id` set to `NULL`. |
| 60 | `students` | `ai_chat_sessions` | `student_id` | 1 : N | `CASCADE` | `CASCADE` | If student is purged, AI study assistant conversations cascade. |
| 61 | `ai_chat_sessions` | `ai_chat_messages` | `session_id` | 1 : N | `CASCADE` | `CASCADE` | Chat messages cascade if parent conversation session is deleted. |
| 62 | `students` | `ai_study_plans` | `student_id` | 1 : N | `CASCADE` | `CASCADE` | AI revision plans cascade upon student profile removal. |
| 63 | `students` | `ai_performance_insights` | `student_id` | 1 : N | `CASCADE` | `CASCADE` | Predictive risk scores cascade upon student profile removal. |

---

### 4. Concurrency & Reservation Subsystem Architecture

```
                                 [ HTTP POST /attendance/sessions ]
                                                 │
                                                 ▼
                                     ┌───────────────────────┐
                                     │ Express.js Controller │
                                     └───────────────────────┘
                                                 │
                                                 ▼
                             ┌───────────────────────────────────────┐
                             │ Node.js Service Layer (ACID Tx Start) │
                             └───────────────────────────────────────┘
                                                 │
                                                 ▼
                                     ┌───────────────────────┐
                                     │ SELECT ... FOR UPDATE │
                                     │  on slot reservation  │
                                     └───────────────────────┘
                                                 │
                 ┌───────────────────────────────┴───────────────────────────────┐
                 │                                                               │
                 ▼                                                               ▼
        [ Reservation Exists ]                                         [ No Prior Reservation ]
                 │                                                               │
    ┌────────────┴────────────┐                                                  │
    ▼                         ▼                                                  ▼
[ Scope: WHOLE_SECTION ]  [ Scope: SUBGROUP_PARTITIONED ]         ┌──────────────────────────────┐
    │                         │                                   │ INSERT INTO slot_reservation │
    ▼                         ▼                                   │ (Enforces Engine Uniqueness) │
REJECT CONFLICT           ┌───┴───────────────────────┐           └──────────────────────────────┘
(Session already claims   │ If new session is ALL:    │                          │
 entire section slot)     │   REJECT CONFLICT         │                          ▼
                          │ If new session is GROUP:  │           ┌──────────────────────────────┐
                          │   ALLOW IF SUB_GROUP FREE │           │ INSERT INTO                  │
                          │   ELSE REJECT CONFLICT    │           │ attendance_sessions          │
                          └───┬───────────────────────┘           └──────────────────────────────┘
                              │                                                  │
                              ▼                                                  ▼
                  ┌───────────────────────┐                         ┌──────────────────────────┐
                  │ INSERT INTO           │                         │ INSERT INTO              │
                  │ attendance_sessions   │                         │ attendance_records       │
                  └───────────────────────┘                         └──────────────────────────┘
                              │                                                  │
                              └──────────────────┬───────────────────────────────┘
                                                 │
                                                 ▼
                                     ┌───────────────────────┐
                                     │ COMMIT TRANSACTION    │
                                     └───────────────────────┘
```

The introduction of `ATTENDANCE_SLOT_RESERVATIONS` enforces engine-level conflict prevention between full-class lectures (`ALL`) and subgroup laboratory sessions (`BATCH_1`, `BATCH_2`). Because MySQL InnoDB serializes inserts and locks against the unique index `(section_id, semester_id, session_date, slot_number, session_type)`, two concurrent requests cannot simultaneously commit conflicting sessions. All operations acquire locks in strict canonical ascending key order, implement lock-first atomic cleanup, and handle transient MySQL deadlock (`1213`) or lock timeout (`1205`) errors via bounded transaction retries to guarantee safe recoverability and state consistency.

