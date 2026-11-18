# STUDENT MODULE — RELATIONAL DATA DICTIONARY
## Complete Schema Specification for All 42 Database Tables

**Project Name:** Student Module — AI-Powered Student Management System  
**Database Server:** MySQL Community Server 26.10.0 / 8.4 LTS  
**Schema Identifier:** `studentmodule_db`  
**Engine & Charset:** InnoDB, `utf8mb4`, `utf8mb4_unicode_ci`  
**Total Tables:** 42 | **Foreign Keys:** 90+ | **Strict Referential Integrity:** Enabled  

---

## 1. USER AUTHENTICATION & ACCESS CONTROL (6 TABLES)

### 1.1 `roles`
Catalog of system roles with distinct authority tiers.
- `id` (INT, PK, AUTO_INCREMENT)
- `code` (VARCHAR(30), UNIQUE): Role identifier (`SUPER_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, `STUDENT`, `ACCOUNTANT`, `LIBRARIAN`, `ADMINISTRATIVE_STAFF`).
- `name` (VARCHAR(100)): Human-readable role title.
- `description` (TEXT): Functional responsibility summary.
- `created_at`, `updated_at` (TIMESTAMP)

### 1.2 `permissions`
Granular operational capability declarations (63 distinct system capabilities).
- `id` (INT, PK, AUTO_INCREMENT)
- `code` (VARCHAR(60), UNIQUE): Capability token (e.g., `STUDENT_ONBOARD`, `MARKS_ENTRY`).
- `module` (VARCHAR(50)): Subsystem domain grouping.
- `description` (TEXT)
- `created_at`, `updated_at` (TIMESTAMP)

### 1.3 `role_permissions`
Cross-reference mapping granting permissions to roles.
- `role_id` (INT, PK, FK -> `roles.id` ON DELETE CASCADE)
- `permission_id` (INT, PK, FK -> `permissions.id` ON DELETE CASCADE)
- `created_at` (TIMESTAMP)

### 1.4 `users`
Master institutional credential and security state ledger.
- `id` (INT, PK, AUTO_INCREMENT)
- `role_id` (INT, FK -> `roles.id`)
- `email` (VARCHAR(191), UNIQUE): Institutional email address.
- `password_hash` (VARCHAR(255)): Bcrypt-12 salted hash (`$2a$12$`).
- `first_name` (VARCHAR(100)), `last_name` (VARCHAR(100))
- `phone_number` (VARCHAR(20), NULL)
- `status` (ENUM: `ACTIVE`, `INACTIVE`, `SUSPENDED`, `LOCKED`)
- `failed_login_attempts` (TINYINT UNSIGNED, DEFAULT 0)
- `locked_until` (DATETIME, NULL): Brute-force lockout timestamp.
- `last_login_at` (DATETIME, NULL)
- `deleted_at` (TIMESTAMP, NULL): Soft-deletion tombstone.
- `created_at`, `updated_at` (TIMESTAMP)

### 1.5 `user_sessions`
Active refresh token sessions tracking authenticated client devices.
- `id` (INT, PK, AUTO_INCREMENT)
- `session_id` (VARCHAR(64), UNIQUE): Ephemeral session token identifier.
- `user_id` (INT, FK -> `users.id` ON DELETE CASCADE)
- `refresh_token_hash` (VARCHAR(64)): SHA-256 hash of refresh token.
- `ip_address` (VARCHAR(45)), `user_agent` (TEXT)
- `is_revoked` (BOOLEAN, DEFAULT FALSE)
- `expires_at` (DATETIME)
- `created_at`, `updated_at` (TIMESTAMP)

### 1.6 `audit_logs`
Immutable forensic logging capturing security and operational changes.
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `user_id` (INT, NULL, FK -> `users.id` ON DELETE SET NULL)
- `action` (VARCHAR(60)): Standard action verb (e.g., `AI_RISK_ANALYSIS`, `FEE_PAYMENT_COLLECT`).
- `entity_type` (VARCHAR(50)): Target table/model (e.g., `STUDENT`, `FEE_PAYMENT`).
- `entity_id` (VARCHAR(64)): Target record identifier.
- `ip_address` (VARCHAR(45)), `user_agent` (TEXT)
- `details` (JSON): Context parameters and state changes.
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)

---

## 2. ACADEMIC HIERARCHY & CURRICULUM (8 TABLES)

- `departments`: `id`, `code` (UNIQUE), `name`, `hod_faculty_id` (FK -> `faculty.id`), `status`, `created_at`.
- `courses`: `id`, `department_id` (FK), `code` (UNIQUE), `name`, `degree_level`, `duration_years`.
- `academic_years`: `id`, `name` (e.g. `2026-2027`), `start_date`, `end_date`, `is_current`.
- `semesters`: `id`, `academic_year_id` (FK), `semester_number` (1–8), `term_type` (`ODD`/`EVEN`), `is_active`.
- `batches`: `id`, `course_id` (FK), `name` (e.g. `2024-2028`), `start_year`, `end_year`.
- `sections`: `id`, `batch_id` (FK), `name` (`A`, `B`), `capacity`, `room_number`.
- `subjects`: `id`, `course_id` (FK), `semester_number`, `code` (UNIQUE), `name`, `type` (`THEORY`, `PRACTICAL`), `credits`, `max_marks`.
- `faculty_subject_allocations`: `id`, `faculty_id` (FK), `subject_id` (FK), `section_id` (FK), `academic_year_id` (FK), `is_coordinator`.

---

## 3. PEOPLE & ENROLLMENT (6 TABLES)

- `students`: `id`, `user_id` (FK -> `users.id`), `registration_number` (UNIQUE USN), `first_name`, `last_name`, `admission_date`, `status` (`ENROLLED`, `ALUMNI`, `DETENTION`).
- `parents`: `id`, `first_name`, `last_name`, `phone_number`, `email`, `occupation`.
- `student_parent_relations`: `student_id` (FK -> `students.id`), `parent_id` (FK -> `parents.id`), `relationship_type` (`FATHER`, `MOTHER`, `GUARDIAN`).
- `student_semester_enrollments`: `id`, `student_id` (FK), `academic_year_id` (FK), `semester_id` (FK), `section_id` (FK), `roll_number`.
- `faculty`: `id`, `user_id` (FK -> `users.id`), `employee_id` (UNIQUE), `designation`, `qualification`, `joining_date`.
- `faculty_department_allocations`: `faculty_id` (FK), `department_id` (FK), `is_primary`.

---

## 4. TIMETABLE & ATTENDANCE (5 TABLES)

- `timetables`: `id`, `academic_year_id` (FK), `semester_id` (FK), `section_id` (FK), `name`, `status` (`ACTIVE`, `SUPERSEDED`).
- `timetable_slots`: `id`, `timetable_id` (FK), `section_id` (FK), `subject_id` (FK), `faculty_id` (FK), `day_of_week` (1–6), `start_time`, `end_time`, `room_number`.
- `attendance_sessions`: `id`, `faculty_id` (FK), `subject_id` (FK), `section_id` (FK), `session_date`, `start_time`, `status`.
- `attendance_records`: `id`, `session_id` (FK), `student_id` (FK), `status` (`PRESENT`, `ABSENT`, `ON_DUTY`, `MEDICAL_LEAVE`).
- `attendance_slot_reservations`: Optimistic concurrency reservation tokens (`reservation_key`, `expires_at`).

---

## 5. EXAMINATIONS & COURSEWORK (5 TABLES)

- `examinations`: `id`, `semester_id` (FK), `name`, `type` (`INTERNAL`, `SEMESTER_END`), `start_date`, `status`.
- `examination_schedules`: `id`, `examination_id` (FK), `subject_id` (FK), `exam_date`, `start_time`, `max_marks`.
- `marks`: `id`, `examination_schedule_id` (FK), `student_id` (FK), `marks_obtained`, `letter_grade` (`O`, `A+`, `A`, `B+`, `B`, `C`, `RA`), `is_published`.
- `assignments`: `id`, `subject_id` (FK), `section_id` (FK), `title`, `due_date`, `max_marks`.
- `submissions`: `id`, `assignment_id` (FK), `student_id` (FK), `file_path`, `submission_timestamp`, `marks_awarded`, `is_late`.

---

## 6. FEES & FINANCIAL TRANSACTIONS (4 TABLES)

- `fee_structures`: `id`, `department_id` (FK), `academic_year_id` (FK), `name`, `total_amount`, `due_date`.
- `fee_categories`: Standard fee heads (`TUITION`, `LAB`, `LIBRARY`, `EXAMINATION`, `HOSTEL`).
- `student_fee_dues`: `id`, `student_id` (FK), `fee_structure_id` (FK), `total_amount`, `concession_amount`, `paid_amount`, `balance_amount`.
- `fee_payments`: `id`, `student_fee_due_id` (FK), `receipt_number` (UNIQUE), `amount_paid`, `payment_method`, `idempotency_key` (UNIQUE), `status` (`COMPLETED`, `REFUNDED`).

---

## 7. LIBRARY & DIGITAL VAULT (3 TABLES)

- `library_books`: `id`, `isbn` (VARCHAR(20), UNIQUE), `title`, `author`, `edition`, `total_copies`, `available_copies`, `shelf_location`.
- `library_transactions`: `id`, `book_id` (FK), `user_id` (FK), `borrow_date`, `due_date`, `return_date`, `fine_amount`, `status` (`ISSUED`, `RETURNED`, `OVERDUE`).
- `student_documents`: `id`, `student_id` (FK), `document_type` (`AADHAAR`, `MARKSHEET`, `INCOME_CERT`), `storage_key` (Opaque UUID), `is_verified`.

---

## 8. COMMUNICATION & AUDIT (2 TABLES)

- `notifications`: `id`, `sender_id` (FK -> `users.id`), `title`, `message`, `type` (`CIRCULAR`, `ALERT`), `priority` (`NORMAL`, `HIGH`), `audience_scope` (`GLOBAL`, `ROLE`, `DEPT`, `SECTION`, `USERS`).
- `notification_recipients`: `notification_id` (FK), `user_id` (FK), `is_read`, `read_at`.

---

## 9. COGNITIVE AI & PREDICTIVE ANALYTICS (4 TABLES)

- `ai_chat_sessions`: `id`, `student_id` (FK -> `students.id`), `title`, `created_at`, `updated_at`.
- `ai_chat_messages`: `id`, `session_id` (FK -> `ai_chat_sessions.id`), `sender_type` (`USER`, `ASSISTANT`, `SYSTEM`), `message_text`, `tokens_used`.
- `ai_study_plans`: `id`, `student_id` (FK), `examination_id` (FK), `title`, `daily_study_hours`, `plan_data` (JSON), `status` (`ACTIVE`, `COMPLETED`).
- `ai_performance_insights`: `id`, `student_id` (FK), `subject_id` (FK), `risk_level` (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`), `attendance_percentage`, `average_internal_marks`, `recommendation_text`, `generated_at`.
