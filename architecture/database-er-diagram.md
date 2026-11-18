> [!WARNING]
> ## SUPERSEDED DOCUMENT — DO NOT USE FOR IMPLEMENTATION
> This document has been **SUPERSEDED** by the authoritative, audited specification:
> **[`database-er-diagram-final.md`](file:///d:/STUDENT_MODULE/architecture/database-er-diagram-final.md)**
> Any discrepancies between this document and `database-er-diagram-final.md` must be resolved in favor of `database-er-diagram-final.md`.

# Student Module – AI-Powered Student Management System
## Document 5: Complete Database Entity-Relationship (ER) Diagram (Final Consistency-Audited Architecture)

---

### 1. Database Identification & Relational Standards

- **Official Database Name:** `studentmodule_db`
- **Official System Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**).
- **Target Engine & Collation:** MySQL Community Server 26.10.x, InnoDB Engine, `utf8mb4_unicode_ci`.
- **Normalization Standard:** Third Normal Form (3NF).
- **Total Tables:** Exactly **41 tables**.

---

### 2. Visual Entity-Relationship Diagram (Mermaid)

The following Mermaid ER diagram illustrates the complete, finalized relational data model of the **Student Module** (`studentmodule_db`), depicting all 41 entities, attributes, primary keys (`PK`), foreign keys (`FK`), unique keys (`UK`), and relational cardinalities across all institutional subsystems.

```mermaid
erDiagram
    %% ==========================================
    %% 1. IDENTITY, ROLES & SECURITY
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
    COURSES ||--o{ STUDENTS : "program"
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
    %% 6. ATTENDANCE SUBSYSTEM
    %% ==========================================
    ATTENDANCE_SESSIONS {
        bigint id PK
        int academic_year_id FK
        int semester_id FK
        int section_id FK
        bigint faculty_subject_allocation_id FK
        int subject_id FK
        bigint faculty_id FK
        bigint timetable_slot_id FK
        date session_date
        tinyint slot_number
        enum session_type
        varchar sub_group UK
        bigint marked_by_user_id FK
    }

    ATTENDANCE_RECORDS {
        bigint id PK
        bigint session_id FK
        bigint student_id FK
        enum status
        varchar remarks
    }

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
    %% 11. NOTIFICATIONS & COMMUNICATION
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

    USERS ||--o{ NOTIFICATIONS : "dispatches"
    NOTIFICATIONS ||--o{ NOTIFICATION_RECIPIENTS : "broadcasts to"
    USERS ||--o{ NOTIFICATION_RECIPIENTS : "receives"

    %% ==========================================
    %% 12. AI SUBSYSTEM & AUDITING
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

    AUDIT_LOGS {
        bigint id PK
        bigint user_id FK
        varchar action
        varchar entity_type
        varchar ip_address
        json changes
    }

    STUDENTS ||--o{ AI_CHAT_SESSIONS : "chats"
    AI_CHAT_SESSIONS ||--o{ AI_CHAT_MESSAGES : "contains"
    STUDENTS ||--o{ AI_STUDY_PLANS : "guided by"
    STUDENTS ||--o{ AI_PERFORMANCE_INSIGHTS : "analyzed"
    USERS ||--o{ AUDIT_LOGS : "performed by"
```

---

### 3. Relationship Integrity & Referential Action Rules (Consistency-Audited)

| Parent Table | Child Table | Relationship | On Delete | On Update | Business Logic & Integrity Justification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `roles` | `users` | 1 : N | `RESTRICT` | `CASCADE` | System roles cannot be deleted if active accounts exist. |
| `users` | `students` | 1 : 1 | `RESTRICT` | `CASCADE` | User accounts linked to students cannot be hard-deleted; soft deletion (`deleted_at`) is mandatory. |
| `users` | `faculty` | 1 : 1 | `RESTRICT` | `CASCADE` | Faculty credentials cannot be hard-deleted; status transitions to `'RELIEVED'` or soft-deleted. |
| `users` | `parents` | 1 : 1 | `SET NULL` | `CASCADE` | Deleting a portal login detaches user account without destroying parent profile. |
| `users` | `user_sessions` | 1 : N | `CASCADE` | `CASCADE` | Terminating or deleting a user automatically purges active session tokens from the store. |
| `departments` | `courses` | 1 : N | `RESTRICT` | `CASCADE` | Academic departments offering active degree programs cannot be deleted. |
| `courses` | `subjects` | 1 : N | `RESTRICT` | `CASCADE` | Curriculum subjects must be archived before a course can be removed. |
| `students` | `student_semester_enrollments` | 1 : N | `RESTRICT` | `CASCADE` | Academic progression terms cannot be dropped if a student exists. |
| `students` | `student_parent_relations` | 1 : N | `RESTRICT` | `CASCADE` | Guardian links cannot be destroyed without administrative reassignment. |
| `semesters` | `attendance_sessions` | 1 : N | `RESTRICT` | `CASCADE` | Direct semester association on sessions prevents orphaned attendance periods. |
| `faculty_subject_allocations` | `attendance_sessions` | 1 : N | `RESTRICT` | `CASCADE` | An allocation cannot be dropped if roll-call sessions have already been recorded under it. |
| `attendance_sessions` | `attendance_records` | 1 : N | `RESTRICT` | `CASCADE` | Prevents accidental deletion of student attendance records when modifying sessions. |
| `examinations` | `examination_schedules` | 1 : N | `RESTRICT` | `CASCADE` | Exam schedules cannot be dropped without an explicit un-scheduling workflow. |
| `examination_schedules` | `marks` | 1 : N | `RESTRICT` | `CASCADE` | Published marks can never be cascaded away. |
| `assignments` | `submissions` | 1 : N | `RESTRICT` | `CASCADE` | Faculty cannot delete an assignment once students have submitted coursework. |
| `student_fee_dues` | `fee_payments` | 1 : N | `RESTRICT` | `CASCADE` | Immutable financial ledger; dues with recorded payments can never be deleted. |
| `fee_payments` | `fee_payments` | 1 : N | `RESTRICT` | `CASCADE` | Original payment records referenced by reversals/refunds cannot be deleted. |
| `timetables` | `timetable_slots` | 1 : N | `CASCADE` | `CASCADE` | Slots are intrinsic to a specific timetable version and have no independent existence. |
| `notifications` | `notification_recipients` | 1 : N | `CASCADE` | `CASCADE` | Recipient read-receipts clean up when parent notification broadcast is purged. |
| `ai_chat_sessions` | `ai_chat_messages` | 1 : N | `CASCADE` | `CASCADE` | Conversational turns clean up if a student deletes their chat session. |
