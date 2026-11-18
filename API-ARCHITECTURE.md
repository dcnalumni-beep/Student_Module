# STUDENT MODULE — RESTful API ARCHITECTURE SPECIFICATION

**System Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 1 Approved Master Architecture)  
**Base URL:** `http://localhost:5000/api/v1` (Production: `https://sms.college.edu/api/v1`)  
**Specification Protocol:** OpenAPI 3.1 / JSON REST / RFC 7807 Error Standard  

---

## 1. REST API DESIGN STANDARDS & CONVENTIONS

### 1.1 URI Hierarchy & Resource Naming
1. **Plural Nouns:** All resource endpoints utilize lowercase plural nouns (e.g., `/api/v1/students`, `/api/v1/departments`, `/api/v1/fee-payments`).
2. **Kebab-Case:** Multi-word URIs use kebab-case (e.g., `academic-years`, `audit-logs`, `fee-templates`).
3. **Sub-Resource Nesting:** Sub-resources that cannot exist independently are nested under their parent resource up to a maximum of 2 levels:
   - `/api/v1/students/:student_id/documents`
   - `/api/v1/departments/:department_id/courses`
   - `/api/v1/courses/:course_id/subjects`
   - Top-level cross-cutting collections remain accessible at the root level with query filtering (e.g., `/api/v1/subjects?course_id=5`).
4. **Action Endpoints (RPC-style exceptions):** Actions that perform state transitions rather than CRUD are formulated with descriptive verbs appended to the resource:
   - `POST /api/v1/auth/login`
   - `POST /api/v1/auth/refresh-token`
   - `POST /api/v1/attendance-sessions/:session_id/submit`
   - `POST /api/v1/attendance-sessions/:session_id/verify`
   - `POST /api/v1/fee-payments/:payment_id/refund`
   - `POST /api/v1/fee-payments/:payment_id/reverse`

---

### 1.2 HTTP Method Semantics
| Method | Usage | Idempotent | Safe | Success Status |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | Retrieve resource representation(s) | Yes | Yes | `200 OK` |
| `POST` | Create a new resource or trigger an action | No | No | `201 Created` or `200 OK` |
| `PUT` | Complete replacement of an existing resource | Yes | No | `200 OK` |
| `PATCH`| Partial update of specified fields of a resource | No | No | `200 OK` |
| `DELETE`| Remove or soft-delete a resource | Yes | No | `200 OK` or `204 No Content` |

---

### 1.3 Standard HTTP Status Codes
- `200 OK`: Request succeeded; response payload contains data.
- `201 Created`: Resource created successfully; `Location` header provided where applicable.
- `204 No Content`: Request succeeded; empty response body (e.g., successful resource deletion).
- `400 Bad Request`: Syntactically invalid request or malformed JSON payload.
- `401 Unauthorized`: Missing, invalid, expired, or revoked JWT access token.
- `403 Forbidden`: Authenticated user lacks the requisite RBAC permission or tenant scope.
- `404 Not Found`: Resource or endpoint does not exist.
- `409 Conflict`: Business rule violation or unique key clash (e.g., duplicate USN, section conflict).
- `422 Unprocessable Content`: Payload syntactically valid but fails semantic Zod schema validation.
- `429 Too Many Requests`: Rate limit threshold exceeded; contains `Retry-After` header.
- `500 Internal Server Error`: Unhandled server exception (opaque error message returned to client).

---

### 1.4 Uniform Response Envelope

#### A. Standard Success Response
All non-binary success responses adhere to the following JSON structure:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Resource retrieved successfully.",
  "data": {
    "id": 101,
    "first_name": "Aarav",
    "last_name": "Sharma",
    "usn": "1MS21CS001"
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "totalRecords": 142,
    "totalPages": 8,
    "requestId": "req-9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "timestamp": "2026-11-12T15:40:00.000Z"
  }
}
```

#### B. Standard Error Response (RFC 7807 Aligned)
Errors always return a structured problem object:
```json
{
  "success": false,
  "statusCode": 422,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The submitted payload failed schema validation.",
    "details": [
      {
        "field": "admission_date",
        "issue": "Admission date cannot be in the future.",
        "received": "2027-01-01"
      },
      {
        "field": "usn",
        "issue": "USN format is invalid for current university regulations."
      }
    ],
    "requestId": "req-9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "timestamp": "2026-11-12T15:40:00.000Z",
    "path": "/api/v1/students"
  }
}
```

---

## 2. AUTHENTICATION & AUTHORIZATION HEADERS

| Header Name | Type | Description | Mandatory For |
| :--- | :--- | :--- | :--- |
| `Authorization` | String | `Bearer <access_token>` (RS256/HS256 signed JWT) | All protected routes |
| `X-Request-ID` | UUID | Client-generated or gateway-assigned correlation ID | All API calls |
| `X-Idempotency-Key`| UUID | Guarantees non-duplicate financial & session transactions | Payments, Refunds, Reversals |
| `Content-Type` | String | Must be `application/json` or `multipart/form-data` | `POST`, `PUT`, `PATCH` requests |
| `Accept` | String | Specifies accepted content representation (`application/json`) | All requests |

---

## 3. QUERY CONVENTIONS: FILTERING, SORTING, SEARCH & PAGINATION

### 3.1 Pagination
- `page`: Integer $\ge 1$ (Default: `1`).
- `limit`: Integer between `1` and `100` (Default: `20`).
- Formula: `OFFSET = (page - 1) * limit`.

### 3.2 Sorting
- `sort`: Comma-delimited list of fields. Prefix `-` designates descending order.
  - Example: `?sort=-created_at,last_name` maps to `ORDER BY created_at DESC, last_name ASC`.

### 3.3 Text Search
- `search` or `q`: Full-text or partial prefix matching on designated entity columns (e.g., `?search=sharma`).

### 3.4 Filtering
- Key-value filters matching database columns:
  - `?department_id=2&academic_year_id=3&status=ACTIVE`
  - Range operators via bracket notation: `?created_at[gte]=2026-01-01&created_at[lte]=2026-06-30`

---

## 4. COMPREHENSIVE ENDPOINT CATALOG (ALL 23 MODULES)

### Module 1: Authentication & Session Management
- `POST /api/v1/auth/login` — Authenticate user via username/email & password; returns tokens.
- `POST /api/v1/auth/logout` — Revoke active refresh token and destroy session.
- `POST /api/v1/auth/refresh-token` — Exchange valid refresh token for a new access token.
- `POST /api/v1/auth/forgot-password` — Initiate password reset workflow (generates secure token).
- `POST /api/v1/auth/reset-password` — Reset password using verified reset token.
- `POST /api/v1/auth/change-password` — Change password for authenticated user (requires current password).
- `GET  /api/v1/auth/me` — Retrieve authenticated user profile, assigned roles, and active permissions.

---

### Module 2: User Profile & Account Settings
- `GET   /api/v1/profile` — Get full personal biodata, contact details, and system preferences.
- `PATCH /api/v1/profile` — Update editable profile fields (phone, address, avatar image URL).
- `GET   /api/v1/profile/preferences` — Get user UI preferences (theme: light/dark, notifications).
- `PATCH /api/v1/profile/preferences` — Update UI settings and alert preferences.

---

### Module 3: Department Management
- `GET    /api/v1/departments` — List departments with filtering (`status`, `search`).
- `POST   /api/v1/departments` — Create a new academic or administrative department (`DEPARTMENT_CREATE`).
- `GET    /api/v1/departments/:id` — Retrieve department details including HOD assignment.
- `PUT    /api/v1/departments/:id` — Update department details (`DEPARTMENT_UPDATE`).
- `DELETE /api/v1/departments/:id` — Soft-delete / deactivate department (`DEPARTMENT_DELETE`).
- `POST   /api/v1/departments/:id/assign-hod` — Assign/reassign faculty member as HOD.

---

### Module 4: Course Management
- `GET    /api/v1/courses` — List degree programs/courses (`department_id`, `degree_level`).
- `POST   /api/v1/courses` — Create a new course (`COURSE_CREATE`).
- `GET    /api/v1/courses/:id` — Get course details, duration, credit requirements, and syllabus.
- `PUT    /api/v1/courses/:id` — Update course details (`COURSE_UPDATE`).
- `DELETE /api/v1/courses/:id` — Deactivate course (`COURSE_DELETE`).

---

### Module 5: Academic Year & Semester
- `GET    /api/v1/academic-years` — List academic calendar years.
- `POST   /api/v1/academic-years` — Register new academic year (`ACADEMIC_YEAR_CREATE`).
- `PATCH  /api/v1/academic-years/:id/set-current` — Designate the current active institutional year.
- `GET    /api/v1/semesters` — List semesters filtered by `academic_year_id` or `course_id`.
- `POST   /api/v1/semesters` — Create semester instance with start and end dates.
- `PATCH  /api/v1/semesters/:id/status` — Transition semester status (`UPCOMING`, `ACTIVE`, `CONCLUDED`).

---

### Module 6: Section Management
- `GET    /api/v1/sections` — List sections by semester and course (`semester_id`, `course_id`).
- `POST   /api/v1/sections` — Create section with specified capacity (`SECTION_CREATE`).
- `GET    /api/v1/sections/:id` — Get section details and assigned class mentor/advisor.
- `POST   /api/v1/sections/:id/assign-advisor` — Assign faculty mentor to section.
- `GET    /api/v1/sections/:id/students` — List all enrolled students in section.
- `POST   /api/v1/sections/:id/students` — Bulk assign or transfer students to section.

---

### Module 7: Subject Management
- `GET    /api/v1/subjects` — List subjects by `course_id`, `semester_id`, `type` (THEORY/LAB).
- `POST   /api/v1/subjects` — Create subject with code, credits, max marks (`SUBJECT_CREATE`).
- `GET    /api/v1/subjects/:id` — Retrieve subject syllabus, credits, and prerequisites.
- `PUT    /api/v1/subjects/:id` — Update subject curriculum details (`SUBJECT_UPDATE`).
- `DELETE /api/v1/subjects/:id` — Deactivate subject (`SUBJECT_DELETE`).
- `GET    /api/v1/subjects/:id/assigned-faculty` — List faculty teaching this subject.

---

### Module 8: Faculty Management
- `GET    /api/v1/faculty` — List faculty directory with department and designation filters.
- `POST   /api/v1/faculty` — Onboard new faculty member and create user account (`FACULTY_CREATE`).
- `GET    /api/v1/faculty/:id` — Retrieve detailed faculty profile, workload, and qualifications.
- `PUT    /api/v1/faculty/:id` — Update faculty profile and employment status (`FACULTY_UPDATE`).
- `GET    /api/v1/faculty/:id/workload` — Retrieve teaching schedule and assigned sections.
- `POST   /api/v1/faculty/:id/assign-subject` — Allocate subject and section to faculty.

---

### Module 9: Student Management
- `GET    /api/v1/students` — Search and filter students (`department_id`, `section_id`, `status`).
- `POST   /api/v1/students` — Register new student admission (`STUDENT_CREATE`).
- `GET    /api/v1/students/:id` — Retrieve student master record, guardian data, and academic summary.
- `PUT    /api/v1/students/:id` — Update student biodata and contact details (`STUDENT_UPDATE`).
- `PATCH  /api/v1/students/:id/status` — Transition student status (`ACTIVE`, `DETAINED`, `ALUMNI`).
- `GET    /api/v1/students/:id/academic-history` — Cumulative semester grades, credits, and backlogs.

---

### Module 10: Student Document Vault
- `GET    /api/v1/students/:id/documents` — List uploaded student documents (certificates, IDs).
- `POST   /api/v1/students/:id/documents` — Upload student document via `multipart/form-data`.
- `GET    /api/v1/students/:id/documents/:doc_id/download` — Stream decrypted document with token validation.
- `PATCH  /api/v1/students/:id/documents/:doc_id/verify` — Mark document verified by administrative staff.
- `DELETE /api/v1/students/:id/documents/:doc_id` — Delete document record and purge storage file.

---

### Module 11: Timetable & Room Scheduling
- `GET    /api/v1/timetables` — Query timetable slots (`section_id`, `faculty_id`, `day_of_week`).
- `POST   /api/v1/timetables` — Create timetable slot with collision validation (`TIMETABLE_CREATE`).
- `PUT    /api/v1/timetables/:id` — Reschedule timetable slot.
- `DELETE /api/v1/timetables/:id` — Remove scheduled slot.
- `GET    /api/v1/timetables/check-clash` — Probe room and faculty availability before booking.

---

### Module 12: Attendance Recording & Verification
- `POST   /api/v1/attendance-sessions` — Open attendance recording session for section and period.
- `GET    /api/v1/attendance-sessions/:id` — Retrieve attendance session status and student roster.
- `POST   /api/v1/attendance-sessions/:id/records` — Submit student attendance marks (PRESENT, ABSENT, LATE, EXCUSED).
- `POST   /api/v1/attendance-sessions/:id/lock` — Submit attendance session for HOD lock and approval.
- `POST   /api/v1/attendance-sessions/:id/verify` — HOD review and approval (`ATTENDANCE_LOCK`).

---

### Module 13: Attendance Summaries & Alerts
- `GET    /api/v1/attendance/summary/student/:student_id` — Subject-wise and cumulative percentage.
- `GET    /api/v1/attendance/summary/section/:section_id` — Section-wide attendance dashboard.
- `GET    /api/v1/attendance/defaulters` — List students falling below minimum threshold (e.g. 75%).
- `POST   /api/v1/attendance/defaulters/notify` — Dispatch automated SMS/Email warning to parents.

---

### Module 14: Examination Management
- `GET    /api/v1/exams` — List scheduled internal and end-semester examinations.
- `POST   /api/v1/exams` — Create exam instance with dates, weightage, and guidelines (`EXAM_CREATE`).
- `GET    /api/v1/exams/:id` — Retrieve exam details and subject timetable.
- `POST   /api/v1/exams/:id/schedule-subject` — Add subject schedule, room allocation, and invigilator.
- `PATCH  /api/v1/exams/:id/status` — Update exam lifecycle (`SCHEDULED`, `ONGOING`, `CONCLUDED`).

---

### Module 15: Marks Entry & Grade Publication
- `GET    /api/v1/exam-marks` — Query marks for section and exam (`exam_id`, `subject_id`, `section_id`).
- `POST   /api/v1/exam-marks/bulk-entry` — Bulk save subject marks entered by faculty (`EXAM_MARKS_ENTRY`).
- `POST   /api/v1/exam-marks/submit-verification` — Faculty locks marks and submits for HOD approval.
- `POST   /api/v1/exam-marks/publish` — Dean/Principal publishes results to student portal (`GRADE_PUBLISH`).
- `GET    /api/v1/grades/report-card/:student_id/:semester_id` — Generate official semester grade card.

---

### Module 16: Assignment Creation & Submission
- `GET    /api/v1/assignments` — List assignments for subject/section (`subject_id`, `faculty_id`).
- `POST   /api/v1/assignments` — Publish new assignment with deadline and attachment (`ASSIGNMENT_CREATE`).
- `GET    /api/v1/assignments/:id` — Retrieve assignment prompt, rubric, and submission stats.
- `POST   /api/v1/assignments/:id/submit` — Student submits work (file attachment + text note).
- `GET    /api/v1/assignments/:id/submissions` — Faculty views student submission roster.
- `POST   /api/v1/assignments/submissions/:sub_id/grade` — Faculty grades submission and provides feedback.

---

### Module 17: Fee Structure & Fee Allocation
- `GET    /api/v1/fee-structures` — List fee structures by course, category, and academic year.
- `POST   /api/v1/fee-structures` — Define fee breakdown (Tuition, Library, Lab, Sports).
- `POST   /api/v1/fee-allocations/bulk` — Generate student fee ledger bills based on fee structure.
- `GET    /api/v1/fee-allocations/student/:student_id` — View student pending dues and payment history.

---

### Module 18: Fee Payment, Refund, Reversal & Ledger
- `POST   /api/v1/fee-payments` — Record student fee payment with `X-Idempotency-Key` (`FEE_PAYMENT_COLLECT`).
- `GET    /api/v1/fee-payments/:id` — Retrieve payment receipt, gateway reference, and breakdown.
- `POST   /api/v1/fee-payments/:id/refund` — Process full or partial refund (`FEE_REFUND_PROCESS`).
- `POST   /api/v1/fee-payments/:id/reverse` — Reverse payment due to dishonored cheque/chargeback (`FEE_REVERSAL_PROCESS`).
- `GET    /api/v1/fee-payments/:id/receipt-pdf` — Stream official PDF tax receipt for payment.
- `GET    /api/v1/fees/defaulters` — List students with overdue fee payments for administrative follow-up.

---

### Module 19: Library Catalog & Book Loans
- `GET    /api/v1/library/books` — Search book catalog by title, author, ISBN, category.
- `POST   /api/v1/library/books` — Register new book titles and copies (`LIBRARY_CATALOG_MANAGE`).
- `POST   /api/v1/library/loans/issue` — Issue book to student or faculty (`LIBRARY_CIRCULATION_MANAGE`).
- `POST   /api/v1/library/loans/:id/return` — Process book return and calculate overdue fine.
- `GET    /api/v1/library/loans/active` — List outstanding book loans with due dates.

---

### Module 20: Notification & Alert Broadcast
- `GET    /api/v1/notifications` — List authenticated user's notifications (`is_read`, `page`).
- `PATCH  /api/v1/notifications/:id/read` — Mark individual notification as read.
- `PATCH  /api/v1/notifications/mark-all-read` — Mark all user notifications as read.
- `POST   /api/v1/notifications/broadcast` — Broadcast announcement to role/department/section (`BROADCAST_CREATE`).
- `GET    /api/v1/notifications/stream` — Server-Sent Events (SSE) live notification socket.

---

### Module 21: AI Services (Advisory, Risk Scoring, Study Planner)
- `GET    /api/v1/ai/risk-analysis/:student_id` — Get ML drop-out risk score and feature importance.
- `POST   /api/v1/ai/study-plan` — Generate personalized week-by-week study schedule via LLM.
- `POST   /api/v1/ai/chat` — Context-aware academic assistant conversation.
- `GET    /api/v1/ai/chat/stream` — SSE token-by-token streaming chat endpoint.
- `GET    /api/v1/ai/performance-insights/department/:dept_id` — Department-wide predictive pass rate analytics.

---

### Module 22: Reports & Analytics
- `GET    /api/v1/reports/executive-summary` — Institution KPI metrics (Enrollment, Revenue, Pass %).
- `GET    /api/v1/reports/attendance-trends` — Attendance analytics across departments and months.
- `GET    /api/v1/reports/exam-analytics` — Grade distribution and course-wise performance curves.
- `GET    /api/v1/reports/financial-summary` — Fee collection, outstanding receivables, refund ledger.
- `POST   /api/v1/reports/export` — Export report dataset to Excel (`.xlsx`) or PDF.

---

### Module 23: User Management, Roles & Audit Logging
- `GET    /api/v1/users` — List system user accounts with status, department, and role filters.
- `POST   /api/v1/users` — Provision new user account (`USER_CREATE`).
- `PATCH  /api/v1/users/:id/status` — Activate, deactivate, or suspend user account.
- `GET    /api/v1/roles` — List RBAC roles and assigned permissions.
- `PUT    /api/v1/roles/:id/permissions` — Update permission assignments for custom roles.
- `GET    /api/v1/audit-logs` — Filterable audit trail (`actor_id`, `action`, `entity_type`, `date_range`).
- `GET    /api/v1/system/settings` — Get institutional configuration parameters.
- `PUT    /api/v1/system/settings` — Update configuration settings (academic terms, fee policies).

---

## 5. RATE LIMITING, THROTTLING & SECURITY POLICIES

### 5.1 Rate Limiting Tiers
Rate limiting is enforced at the Express API Gateway level using Redis-backed token buckets (with memory fallback):

| Rate Limit Tier | Window | Max Requests | Endpoints Covered |
| :--- | :--- | :--- | :--- |
| **Authentication Tier** | 15 minutes | 5 attempts | `/api/v1/auth/login`, `/api/v1/auth/forgot-password` |
| **Public / Static Tier** | 1 minute | 120 requests | Public health check, documentation, static catalogs |
| **General Authenticated Tier** | 1 minute | 100 requests | Standard CRUD operations across all modules |
| **Financial Operations Tier** | 1 minute | 30 requests | Payment collection, refunds, reversals |
| **AI Inference & LLM Tier** | 1 minute | 15 requests | AI study planner, chat completions, predictive scoring |
| **File Export & Reports Tier** | 5 minutes | 10 requests | Heavy PDF generation, Excel batch exports |

---

## 6. FILE UPLOAD & BINARY STREAMING SPECIFICATIONS

### 6.1 Upload Policy (Multer Middleware)
1. **Allowed MIME Types:**
   - Documents: `application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (`.docx`)
   - Profile Avatars: `image/jpeg`, `image/png`, `image/webp`
   - Data Imports: `text/csv`, `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (`.xlsx`)
2. **File Size Limits:**
   - Avatars: Max 2 MB.
   - Student Documents / Assignment Submissions: Max 10 MB per file.
   - Bulk Import Sheets: Max 15 MB.
3. **Storage Security:**
   - Uploaded files are renamed using crypto UUIDs: `UUIDv4 + sanitized_extension`.
   - Never stored in public web root. Stored in non-executable private directory: `uploads/private/`.
   - Files are validated using binary magic bytes (not solely trusting user-supplied `Content-Type`).

### 6.2 Secure Streaming Retrieval
- Documents are never exposed via static URL routing.
- Download endpoint: `GET /api/v1/students/:id/documents/:doc_id/download`
- Request pipeline:
  1. Authenticate token.
  2. Verify user has `STUDENT_DOCUMENT_READ` permission or is accessing their own personal record.
  3. Stream binary via Node `fs.createReadStream()` with headers:
     - `Content-Type: application/pdf`
     - `Content-Disposition: inline; filename="original_name.pdf"`
     - `Cache-Control: private, no-cache, no-store, must-revalidate`

---

## 7. REAL-TIME & STREAMING PROTOCOLS (SSE)

### 7.1 Server-Sent Events (SSE) Architecture
For AI response generation and live alert broadcasts, HTTP Server-Sent Events (`text/event-stream`) are utilized to eliminate WebSocket overhead while ensuring robust, reconnectable real-time streaming:
1. **Connection Endpoint:** `GET /api/v1/ai/chat/stream?session_id=...`
2. **Headers Returned:**
   - `Content-Type: text/event-stream`
   - `Cache-Control: no-cache`
   - `Connection: keep-alive`
   - `X-Accel-Buffering: no` (disables Nginx reverse proxy buffering)
3. **Payload Structure:**
   ```text
   event: message
   data: {"chunk": "Based on your current attendance of 68% in Data Structures, "}

   event: message
   data: {"chunk": "you need to attend the next 6 consecutive lectures to reach 75%."}

   event: done
   data: {"status": "complete", "tokens": 42}
   ```

