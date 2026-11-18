# STUDENT MODULE — COMPLETE REST API REFERENCE
## Comprehensive API Specification, Endpoints & Authentication Protocols

**Project Name:** Student Module — AI-Powered Student Management System  
**Base URL:** `/api/v1`  
**Authentication Scheme:** HTTP Bearer JSON Web Token (`Authorization: Bearer <accessToken>`)  
**Error Standard:** RFC 7807 Problem Details for HTTP APIs  

---

## 1. AUTHENTICATION & ACCESS CONTROL (`/api/v1/auth`)

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `POST` | `/auth/login` | Authenticate user credentials, issue dual tokens (access + refresh) | Public |
| `POST` | `/auth/refresh-token` | Rotate refresh token and issue a fresh access token | Public |
| `POST` | `/auth/logout` | Revoke current session and refresh token in `user_sessions` | Authenticated |
| `GET` | `/auth/me` | Retrieve profile, assigned role, and granular permission list | Authenticated |
| `POST` | `/auth/change-password`| Update user account password with old password verification | Authenticated |

---

## 2. ACADEMIC HIERARCHY MANAGEMENT

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/departments` | List institutional departments with optional pagination | Authenticated |
| `POST` | `/departments` | Create new academic department | `DEPT_MANAGE` |
| `GET` | `/departments/:id` | Retrieve department details and active courses | Authenticated |
| `GET` | `/courses` | List degree courses filtered by department ID | Authenticated |
| `POST` | `/courses` | Create new degree course | `COURSE_MANAGE` |
| `GET` | `/academic-years` | List academic calendar years | Authenticated |
| `POST` | `/academic-years` | Provision academic calendar year | `ACADEMIC_YEAR_MANAGE`|
| `GET` | `/semesters` | List semester nodes filtered by academic year | Authenticated |
| `GET` | `/sections` | List class sections filtered by cohort batch ID | Authenticated |

---

## 3. STUDENT MANAGEMENT (`/api/v1/students`)

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/students` | Paginated student roster with department/search filters | `STUDENT_READ` |
| `POST` | `/students` | Onboard student, create user account, link initial term | `STUDENT_ONBOARD` |
| `GET` | `/students/:id` | 360-degree student profile with enrollment history | `STUDENT_READ` |
| `PUT` | `/students/:id` | Update student demographic and contact details | `STUDENT_UPDATE` |
| `GET` | `/students/:id/parents` | Retrieve linked parent/guardian contact records | `STUDENT_READ` |
| `POST` | `/students/:id/parents` | Link parent/guardian with relationship classification | `STUDENT_ONBOARD` |

---

## 4. CURRICULUM, TIMETABLE & ATTENDANCE

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/subjects` | List curriculum subjects with syllabus credits | `SUBJECT_READ` |
| `POST` | `/subjects` | Catalog new theory or practical subject paper | `SUBJECT_MANAGE` |
| `GET` | `/timetable/slots` | Query collision-free timetable grid by section/faculty | `TIMETABLE_READ` |
| `POST` | `/timetable/slots` | Schedule period slot with collision detection | `TIMETABLE_MANAGE` |
| `POST` | `/attendance/sessions` | Launch attendance roll-call with optimistic locking | `ATTENDANCE_RECORD` |
| `POST` | `/attendance/records` | Commit student present/absent roster entries | `ATTENDANCE_RECORD` |
| `GET` | `/attendance/audit` | Query attendance shortage list below 75% threshold | `ATTENDANCE_AUDIT` |

---

## 5. EXAMINATIONS, MARKS & ASSIGNMENTS

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/examinations` | List continuous assessment and end-semester series | `EXAM_READ` |
| `POST` | `/examinations` | Schedule new examination series | `EXAM_MANAGE` |
| `GET` | `/marks/schedule/:id` | Retrieve student marks entry grid for an exam paper | `MARKS_READ` |
| `POST` | `/marks/entry` | Save marks entries with 10-point scale grade scoring | `MARKS_ENTRY` |
| `POST` | `/marks/publish` | Formally publish examination marks shielding edits | `MARKS_PUBLISH` |
| `GET` | `/assignments` | List coursework tasks filtered by subject and section | `ASSIGNMENT_READ` |
| `POST` | `/assignments` | Publish coursework with deadline and scoring rubric | `ASSIGNMENT_MANAGE` |
| `POST` | `/assignments/submit` | Upload student submission with timestamp verification | `ASSIGNMENT_SUBMIT` |

---

## 6. FINANCIAL LEDGER & FEES (`/api/v1/fees`)

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/fees/structures` | List active institutional fee schedules | `FEE_STRUCTURE_READ` |
| `POST` | `/fees/structures` | Create new department/category fee structure | `FEE_STRUCTURE_MANAGE`|
| `GET` | `/fees/student/:id` | Query student dues, total invoiced, and balance | `FEE_DUE_READ` |
| `POST` | `/fees/payments` | Record idempotent payment with `X-Idempotency-Key` | `FEE_COLLECTION` |
| `POST` | `/fees/refunds` | Process compensating refund with immutable ledger audit | `FEE_REFUND` |
| `GET` | `/fees/defaulters` | Query overdue student defaulters by aging buckets | `FEE_REPORT_EXPORT` |

---

## 7. LIBRARY CIRCULATION & DIGITAL VAULT

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/library/books` | Search ISBN catalog and available copy inventory | `BOOK_CATALOG_READ` |
| `POST` | `/library/books` | Catalog new book with shelf location and copy count | `BOOK_CATALOG_MANAGE`|
| `POST` | `/library/issue` | Check out volume adhering to 3/6-book role quotas | `LIBRARY_CIRCULATION`|
| `POST` | `/library/return` | Check in volume and compute ₹5/day overdue tariff | `LIBRARY_CIRCULATION`|
| `GET` | `/documents/student/:id`| Retrieve verified identity documents from vault | `DOC_READ` |
| `POST` | `/documents/upload` | Upload document to vault with opaque storage key | `DOC_UPLOAD` |
| `PATCH`| `/documents/:id/verify` | Authenticate and verify student credential document | `DOC_VERIFY` |

---

## 8. NOTIFICATIONS & AUDITING

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/notifications` | Retrieve paginated user notifications drawer | `NOTIF_READ` |
| `GET` | `/notifications/unread-count`| Fast probe for navigation bar notification badge | `NOTIF_READ` |
| `GET` | `/notifications/stream`| Real-time Server-Sent Events (SSE) live push socket | `NOTIF_READ` |
| `POST` | `/notifications/broadcast` | Broadcast targeted notice (GLOBAL, ROLE, DEPT) | `NOTIF_BROADCAST_DEPT`|
| `GET` | `/audit-logs` | Query forensic audit logs with filters and date range | `AUDIT_READ` |
| `GET` | `/audit-logs/statistics` | Retrieve aggregate system-wide audit telemetry | `AUDIT_READ` |

---

## 9. AI PREDICTIVE ANALYTICS (`/api/v1/ai`)

| Method | Endpoint | Description | Permission Required |
| :---: | :--- | :--- | :---: |
| `GET` | `/ai/risk-analysis/:id` | Tabular academic risk inference (`LOW` to `CRITICAL`) | `AI_INSIGHTS_READ` |
| `POST` | `/ai/study-plan` | Synthesize Pomodoro day-by-day exam study schedule | `AI_STUDY_PLAN_GENERATE`|
| `POST` | `/ai/chat` | RAG regulatory advisory Q&A with policy citations | `AI_CHAT_ACCESS` |
| `GET` | `/ai/chat/sessions` | Retrieve conversation session threads and history | `AI_CHAT_ACCESS` |

