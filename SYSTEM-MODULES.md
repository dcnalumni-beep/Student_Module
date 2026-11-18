# Student Module — AI-Powered Student Management System
## COMPLETE SYSTEM MODULES SPECIFICATION (MODULES 1 THROUGH 23)

**Document Identifier:** `SYSTEM-MODULES.md`  
**Official Project Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**)  
**Project Workspace:** `D:\STUDENT_MODULE`  
**Authoritative Architectural Phase:** **Phase 1 — Complete System Architecture Design**  
**Authoritative Date:** November 2026  

---

### Executive Overview

This document provides the definitive functional and architectural specification for all **23 core modules** of the Student Module ERP platform. Every module defines its business purpose, functional requirements, user access roles, database dependencies across the 42 approved relational tables, backend service logic, frontend UI views, and REST API contracts.

```
========================================================================================================
COMPLETE 23-MODULE INVENTORY MATRIX
========================================================================================================
 1. Dashboard Module                        13. Results and Grade Management
 2. Student Management Module               14. Assignment Management Module
 3. Faculty Management Module               15. Fees Management Module
 4. Department Management Module            16. Library Management Module
 5. Course Management Module                17. Notification Management Module
 6. Subject Management Module               18. AI Assistant Module
 7. Academic Year Management Module         19. Reports and Analytics Module
 8. Semester Management Module              20. User Management Module
 9. Section Management Module               21. Role & Permission Management
10. Timetable Management Module             22. System Settings Module
11. Attendance Management Module            23. Audit Logs Module
12. Examination Management Module
========================================================================================================
```

---

## Module Specifications

### 1. Dashboard Module
- **Purpose:** Serve as the unified, role-personalized landing workspace presenting real-time actionable metrics, alerts, and operational shortcuts.
- **Main Features:** Role-specific KPI metric cards (students enrolled, faculty count, daily attendance %, fee collections, active alerts), urgent notification carousel, attendance shortage warning gauges (<75%), upcoming exam countdown timers, and quick-action shortcuts.
- **User Roles:** Super Admin, Principal, HOD, Faculty, Student, Administrative Staff, Accountant, Librarian.
- **Database Dependencies:** `users`, `students`, `faculty`, `departments`, `attendance_records`, `marks`, `examinations`, `student_fee_dues`, `notifications`.
- **Backend Responsibilities:** Aggregate role-specific summary statistics via optimized indexed SQL queries; cache summary metrics in Redis/in-memory cache for high-volume dashboard views.
- **Frontend Components:** `AppLayout`, `StatCard`, `AttendanceGauge`, `UpcomingExamsWidget`, `QuickActionsBar`, `RecentActivityFeed`, `FeeCollectionCard`.
- **API Endpoints:**
  - `GET /api/v1/dashboard/metrics` (Fetches aggregated KPI metrics tailored to the authenticated role).
  - `GET /api/v1/dashboard/activities` (Recent system, academic, or institutional events).
  - `GET /api/v1/dashboard/alerts` (Urgent actionable alerts: low attendance, pending fees, unapproved marks).

---

### 2. Student Management Module
- **Purpose:** Maintain the authoritative institutional lifecycle record for enrolled students from initial admission through graduation or alumni status.
- **Main Features:** Comprehensive student profiles (personal, contact, guardian, academic history), registration number generation, section assignment, document repository, bulk CSV/Excel import/export, student search, filtering, and status transitions (`ENROLLED`, `PROMOTED`, `DETAINED`, `DISCONTINUED`, `ALUMNI`, `SUSPENDED`).
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (CRUD Dept), Faculty (Read Assigned), Student (Read Self, Update Bio), Administrative Staff (Admissions CRUD).
- **Database Dependencies:** `users`, `students`, `departments`, `courses`, `batches`, `sections`, `student_documents`, `student_parent_relations`, `parents`.
- **Backend Responsibilities:** Generate unique institutional registration numbers (`REG-YYYY-XXX`); process document uploads via Multer; stream CSV/Excel imports in atomic batches; enforce departmental scoping.
- **Frontend Components:** `StudentRosterTable`, `StudentProfileView`, `RegistrationWizardModal`, `DocumentUploadDropzone`, `BulkImportModal`, `StudentFilterToolbar`.
- **API Endpoints:**
  - `GET /api/v1/students` (Paginated, filterable by department, course, batch, section, status).
  - `POST /api/v1/students` (Single student registration with user account provisioning).
  - `POST /api/v1/students/import` (Multipart/form-data CSV/Excel stream).
  - `GET /api/v1/students/:id` (Detailed student profile with academic history and documents).
  - `PUT /api/v1/students/:id` (Update profile details).
  - `PATCH /api/v1/students/:id/status` (Update admission status with audit remarks).
  - `POST /api/v1/students/:id/documents` (Upload verification certificates).
  - `GET /api/v1/students/export` (Stream filtered roster to Excel/CSV).

---

### 3. Faculty Management Module
- **Purpose:** Manage teaching staff profiles, academic qualifications, departmental allocations, and track weekly teaching workload.
- **Main Features:** Faculty directory, permanent employee ID tracking (`EMP-CS-012`), primary and cross-departmental postings, subject specialization catalog, weekly period load calculator, faculty search, status management (`ACTIVE`, `ON_LEAVE`, `RELIEVED`).
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (Assign Load, Read Dept), Faculty (Read Self/Peers), Student (Read Instructors).
- **Database Dependencies:** `users`, `faculty`, `departments`, `faculty_department_allocations`, `faculty_subject_allocations`.
- **Backend Responsibilities:** Calculate faculty weekly contact hours; ensure maximum teaching workload constraints are not breached; manage cross-department teaching postings.
- **Frontend Components:** `FacultyRosterTable`, `FacultyProfileCard`, `WorkloadMatrixGrid`, `FacultyAllocationModal`, `FacultyFilterBar`.
- **API Endpoints:**
  - `GET /api/v1/faculty` (Paginated list, filterable by department, designation, status).
  - `POST /api/v1/faculty` (Create faculty employee profile).
  - `GET /api/v1/faculty/:id` (Full profile with teaching allocations and timetable).
  - `PUT /api/v1/faculty/:id` (Update faculty profile).
  - `GET /api/v1/faculty/:id/workload` (Computed weekly period slots and assigned subjects).
  - `POST /api/v1/faculty/allocations` (Assign teacher to department/subject/section).

---

### 4. Department Management Module
- **Purpose:** Define and manage institutional academic departments (e.g. Computer Science, Mechanical Engineering) and departmental head assignments.
- **Main Features:** Department code registry (`CSE`, `MECH`), department name, Head of Department (HOD) user assignment, departmental contact details, status toggle (`ACTIVE`, `INACTIVE`), soft deletion.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (Read Assigned).
- **Database Dependencies:** `departments`, `users`, `courses`, `faculty`.
- **Backend Responsibilities:** Prevent deletion of departments with active courses or students (`ON DELETE RESTRICT`); synchronize HOD role assignments upon department updates.
- **Frontend Components:** `DepartmentGridCard`, `DepartmentModal`, `HODAssignmentSelect`, `DepartmentDetailView`.
- **API Endpoints:**
  - `GET /api/v1/departments` (List all academic departments with HOD summary).
  - `POST /api/v1/departments` (Create department).
  - `GET /api/v1/departments/:id` (Department profile with course statistics).
  - `PUT /api/v1/departments/:id` (Update department name or HOD assignment).
  - `DELETE /api/v1/departments/:id` (Soft-delete department).

---

### 5. Course Management Module
- **Purpose:** Administer degree programs offered by academic departments (B.Tech, M.Tech, Diploma).
- **Main Features:** Degree level (`UNDERGRADUATE`, `POSTGRADUATE`, `DIPLOMA`), program duration in years, total operational semesters, department association, unique course code (`BTECH_CSE`).
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (Read Dept Courses).
- **Database Dependencies:** `courses`, `departments`, `semesters`, `batches`.
- **Backend Responsibilities:** Enforce composite key integrity (`courses(id, department_id)`); validate total semester count against program duration.
- **Frontend Components:** `CourseListTable`, `CourseModal`, `ProgramStructureCard`.
- **API Endpoints:**
  - `GET /api/v1/courses` (Filterable by department and degree level).
  - `POST /api/v1/courses` (Create course).
  - `GET /api/v1/courses/:id` (Detailed course structure).
  - `PUT /api/v1/courses/:id` (Update course).
  - `DELETE /api/v1/courses/:id` (Soft-delete course).

---

### 6. Subject Management Module
- **Purpose:** Configure syllabus course units, credit values, subject types, and examination grading thresholds.
- **Main Features:** Subject code (`CS401`), subject name, semester number, credit value (`DECIMAL(3,1)`), subject type (`THEORY`, `LABORATORY`, `ELECTIVE`, `PROJECT`), maximum internal marks, maximum external marks, syllabus summary text.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (CRUD Dept Subjects), Faculty (Read Assigned), Student (Read Enrolled).
- **Database Dependencies:** `subjects`, `courses`, `departments`, `faculty_subject_allocations`.
- **Backend Responsibilities:** Ensure total marks equal 100 (`max_internal + max_external`); validate credit point limits per semester.
- **Frontend Components:** `SubjectCatalogTable`, `SubjectModal`, `SyllabusViewerModal`.
- **API Endpoints:**
  - `GET /api/v1/subjects` (Filterable by course, semester, department).
  - `POST /api/v1/subjects` (Create subject unit).
  - `GET /api/v1/subjects/:id` (Subject syllabus and allocation history).
  - `PUT /api/v1/subjects/:id` (Update subject).
  - `DELETE /api/v1/subjects/:id` (Soft-delete subject).

---

### 7. Academic Year Management Module
- **Purpose:** Define institutional calendar years and designate the active operational calendar.
- **Main Features:** Operational code (`2025-2026`), start date, end date, single current calendar flag (`is_current`), calendar year archive.
- **User Roles:** Super Admin (Full CRUD), Principal (Read & Toggle Active).
- **Database Dependencies:** `academic_years`, `semesters`, `timetables`, `examinations`.
- **Backend Responsibilities:** Guarantee single current academic year by resetting other rows when `is_current = TRUE` is saved.
- **Frontend Components:** `AcademicYearTable`, `AcademicYearModal`, `CurrentYearBadge`.
- **API Endpoints:**
  - `GET /api/v1/academic-years` (List calendar years).
  - `POST /api/v1/academic-years` (Create academic year).
  - `PATCH /api/v1/academic-years/:id/set-current` (Designate active operational year).

---

### 8. Semester Management Module
- **Purpose:** Administer operational semester terms within academic years for each degree program.
- **Main Features:** Term identifier (e.g. Semester 1 to 8), type (`ODD`, `EVEN`), start date, end date, operational status (`UPCOMING`, `ACTIVE`, `COMPLETED`), academic year and course linkage.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (Read Dept Terms).
- **Database Dependencies:** `semesters`, `academic_years`, `courses`, `student_semester_enrollments`.
- **Backend Responsibilities:** Enforce `uq_semester_term (academic_year_id, course_id, semester_number)` to prevent duplicate terms.
- **Frontend Components:** `SemesterTimelineView`, `SemesterModal`, `TermStatusPill`.
- **API Endpoints:**
  - `GET /api/v1/semesters` (Filterable by academic year and course).
  - `POST /api/v1/semesters` (Create semester term).
  - `PATCH /api/v1/semesters/:id/status` (Transition term status).

---

### 9. Section Management Module
- **Purpose:** Divide admission batches into manageable classroom subdivisions for lectures, labs, and roll-calls.
- **Main Features:** Admission batch linkage, section label (`Section A`, `Section B`), capacity limit (default 60), student roster association.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (CRUD Dept Sections), Administrative Staff (Assign Students).
- **Database Dependencies:** `sections`, `batches`, `student_semester_enrollments`.
- **Backend Responsibilities:** Prevent section enrollment beyond configured capacity; enforce unique section names within batches.
- **Frontend Components:** `SectionRosterCard`, `SectionModal`, `CapacityProgressBar`.
- **API Endpoints:**
  - `GET /api/v1/sections` (Filterable by batch and course).
  - `POST /api/v1/sections` (Create section).
  - `GET /api/v1/sections/:id/students` (List enrolled students with roll numbers).

---

### 10. Timetable Management Module
- **Purpose:** Design, visualize, and maintain conflict-free weekly class schedules across departments, rooms, faculty members, and student sections.
- **Main Features:** Interactive weekly schedule grid, automated collision detector (prevents double-booking teachers or classrooms in overlapping periods), timetable versioning (`v1.0`, `v2.0`), approval lifecycle (`DRAFT`, `ACTIVE`, `SUPERSEDED`, `ARCHIVED`).
- **User Roles:** Super Admin (Full Access), Principal (Read All), HOD (Create & Approve Dept), Faculty (View Teaching Grid), Student (View Class Grid).
- **Database Dependencies:** `timetables`, `timetable_slots`, `subjects`, `faculty`, `sections`, `semesters`.
- **Backend Responsibilities:** Execute collision detection queries before slot insert (`SELECT * FROM timetable_slots WHERE faculty_id = ? AND day_of_week = ? AND start_time < ? AND end_time > ?`); enforce atomic version activation.
- **Frontend Components:** `WeeklyTimetableGrid`, `SlotAssignmentModal`, `RoomAvailabilityChecker`, `PrintableTimetableCard`.
- **API Endpoints:**
  - `GET /api/v1/timetables/sections/:sectionId` (Weekly grid for section).
  - `GET /api/v1/timetables/faculty/:facultyId` (Personal teaching timetable).
  - `POST /api/v1/timetables` (Create new timetable draft).
  - `POST /api/v1/timetables/:id/slots` (Add slot with conflict validation).
  - `DELETE /api/v1/timetables/slots/:id` (Remove slot).
  - `PATCH /api/v1/timetables/:id/activate` (Approve and activate version).

---

### 11. Attendance Management Module
- **Purpose:** Provide high-speed, dual-mode (daily homeroom and subject-wise period) attendance roll-call logging, cumulative percentage computation, and statutory shortage enforcement.
- **Main Features:** Fast-action batch attendance recording sheet, automated cumulative percentage recalculation, statutory <75% attendance shortage alert dispatcher, monthly attendance summary sheets, audit tracking for attendance edits.
- **User Roles:** Super Admin (Audit), Principal (Read All), HOD (Review & Audit Dept), Faculty (Log & Update Assigned), Student (View Self), Parent (View Ward).
- **Database Dependencies:** `attendance_slot_reservations`, `attendance_sessions`, `attendance_records`, `subjects`, `sections`, `students`, `faculty`.
- **Backend Responsibilities:** Atomic transaction coordination claiming `attendance_slot_reservations` before creating sessions; lock-first atomic cleanup; recalculate student cumulative attendance percentages.
- **Frontend Components:** `AttendanceRosterSheet`, `AttendanceCalendarView`, `ShortageAlertTable`, `AttendanceReportExport`.
- **API Endpoints:**
  - `GET /api/v1/attendance/roster` (Fetch student list for subject/section/date).
  - `POST /api/v1/attendance/sessions` (Submit batch attendance roll-call).
  - `GET /api/v1/attendance/students/:id/summary` (Cumulative percentage and session history).
  - `GET /api/v1/attendance/reports/shortage` (List students with <75% attendance).
  - `PUT /api/v1/attendance/records/:id` (Rectify attendance status within allowed window).

---

### 12. Examination Management Module
- **Purpose:** Coordinate institutional assessment series, including continuous internal assessments (CAT 1, CAT 2), practical exams, and semester finals.
- **Main Features:** Examination series creation, subject examination schedules, exam room assignment, exam status lifecycle (`SCHEDULED`, `IN_PROGRESS`, `EVALUATION`, `PUBLISHED`, `ARCHIVED`), hall ticket generation.
- **User Roles:** Super Admin (Full CRUD), Principal (Approve/Publish), HOD (Create Dept Schedules), Faculty (View Invigilation Duties), Student (View Schedules & Hall Tickets).
- **Database Dependencies:** `examinations`, `examination_schedules`, `subjects`, `semesters`, `courses`, `academic_years`.
- **Backend Responsibilities:** Validate exam schedule date collisions; enforce `passing_marks <= max_marks` via schema constraints; lock exam parameters once exams commence.
- **Frontend Components:** `ExamSeriesTable`, `ExamSchedulerModal`, `HallTicketView`, `ExamCalendarGrid`.
- **API Endpoints:**
  - `GET /api/v1/examinations` (List active and past exam series).
  - `POST /api/v1/examinations` (Create examination series).
  - `POST /api/v1/examinations/:id/schedules` (Publish subject date/time schedules).
  - `GET /api/v1/examinations/:id/hall-ticket` (Generate printable student hall ticket).
  - `PATCH /api/v1/examinations/:id/status` (Transition examination status).

---

### 13. Results and Grade Management Module
- **Purpose:** Digitize raw mark capture, rubric-based grading, automated GPA/CGPA computation, and semester report card publishing.
- **Main Features:** High-density spreadsheet mark entry grid for faculty, absent flag handling (`is_absent`), automated letter grade mapping (O, A+, A, B+, B, C, F), semester GPA and cumulative CGPA calculator, mark sheet PDF generation.
- **User Roles:** Super Admin (Audit), Principal (Review All), HOD (Lock & Approve Dept Marks), Faculty (Enter & Edit Assigned), Student (View Published Marks).
- **Database Dependencies:** `marks`, `examination_schedules`, `subjects`, `students`, `semesters`.
- **Backend Responsibilities:** Validate marks against `max_marks`; compute credit-weighted sums for GPA:
  $$\text{GPA} = \frac{\sum (\text{Credits} \times \text{Grade Point})}{\sum \text{Credits}}$$
  Enforce grade locking once approved by HOD/Principal.
- **Frontend Components:** `GradebookSpreadsheet`, `StudentReportCard`, `MarksEntryModal`, `CGPATrendChart`.
- **API Endpoints:**
  - `GET /api/v1/marks/schedules/:scheduleId` (Roster mark entry sheet).
  - `POST /api/v1/marks/batch` (Submit batch student marks).
  - `GET /api/v1/marks/students/:studentId/report-card` (Computed term grade report).
  - `POST /api/v1/marks/schedules/:scheduleId/lock` (HOD mark approval lock).

---

### 14. Assignment Management Module
- **Purpose:** Digitize homework and coursework assignments, track deadlines, enable digital submissions, and streamline faculty grading.
- **Main Features:** Assignment publishing with document attachments, due-date countdown timers, student file submission dropzone, rubric scoring and qualitative feedback, late submission tracking.
- **User Roles:** Super Admin (Audit), Principal (Read), HOD (Audit Dept), Faculty (CRUD Assigned), Student (Submit Work, View Feedback).
- **Database Dependencies:** `assignments`, `submissions`, `subjects`, `sections`, `students`, `faculty`.
- **Backend Responsibilities:** Store submission files in private vault; verify deadline compliance (tagging submissions as `'SUBMITTED'` vs `'LATE'`); manage file streaming.
- **Frontend Components:** `AssignmentListTable`, `AssignmentComposerModal`, `SubmissionDropzone`, `GradingReviewModal`.
- **API Endpoints:**
  - `GET /api/v1/assignments` (Filterable by subject/section).
  - `POST /api/v1/assignments` (Publish new assignment).
  - `POST /api/v1/assignments/:id/submissions` (Student file upload).
  - `POST /api/v1/submissions/:id/grade` (Faculty award score & feedback).

---

### 15. Fees Management Module
- **Purpose:** Structure institutional academic fees, assess student dues, record payments with immutable audit lineage, and manage refunds/reversals.
- **Main Features:** Multi-category fee structure setup (Tuition, Lab, Library, Development), quota categorization (`GENERAL`, `MANAGEMENT`, `SCHOLARSHIP`, `GOVERNMENT`), student fee ledger, automated receipt numbering (`REC-YYYY-XXXXX`), payment modes (Cash, Cheque, UPI, Online, Card), compensating refund/reversal records, fee defaulter export.
- **User Roles:** Super Admin (Full CRUD), Principal (Read Financials), Accountant (Fee Collection CRUD), Student (View Balance & Receipts), Parent (View Balance & Pay).
- **Database Dependencies:** `fee_structures`, `student_fee_dues`, `fee_payments`, `students`, `courses`.
- **Backend Responsibilities:** Atomic transaction handling; exact monetary precision via `decimal.js`; enforce `chk_fp_parent_ref` (refunds must reference original receipts); prevent negative balances.
- **Frontend Components:** `FeeLedgerTable`, `PaymentModal`, `ReceiptViewer`, `DefaulterListTable`, `FeeStructureConfig`.
- **API Endpoints:**
  - `GET /api/v1/fees/structures` (List fee structures by course/year).
  - `POST /api/v1/fees/structures` (Configure new fee schedule).
  - `GET /api/v1/fees/students/:studentId/dues` (Current balance and payment history).
  - `POST /api/v1/fees/payments` (Record payment and generate receipt).
  - `POST /api/v1/fees/refunds` (Issue compensating refund referencing parent payment).
  - `GET /api/v1/fees/reports/defaulters` (Filter students with outstanding balances).

---

### 16. Library Management Module
- **Purpose:** Automate institutional library book cataloging, circulation checkouts/returns, due-date tracking, and overdue fine accrual.
- **Main Features:** ISBN catalog search, rack location mapping, copy availability counter, 1-click book checkout/check-in, automated fine calculation for overdue loans.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), Librarian (Full Circulation CRUD), Faculty (Catalog Search, Borrow), Student (Catalog Search, Borrow History).
- **Database Dependencies:** `library_books`, `library_transactions`, `users`, `departments`.
- **Backend Responsibilities:** Enforce borrowing caps (max 3 books for students, 6 for faculty); calculate overdue fines automatically based on daily institutional rate.
- **Frontend Components:** `BookCatalogSearch`, `IssueReturnScannerModal`, `BorrowingHistoryTable`, `OverdueFineManager`.
- **API Endpoints:**
  - `GET /api/v1/library/books` (Search by title, author, ISBN).
  - `POST /api/v1/library/books` (Register book).
  - `POST /api/v1/library/transactions/issue` (Issue book to student/faculty).
  - `POST /api/v1/library/transactions/:id/return` (Process return & calculate fine).
  - `GET /api/v1/library/users/:userId/active-loans` (Active borrowed books).

---

### 17. Notification Management Module
- **Purpose:** Deliver timely, targeted institutional communications, circulars, emergency alerts, attendance shortage warnings, and fee reminders.
- **Main Features:** Broadcast circulars, department/class notifications, priority tags (`LOW`, `NORMAL`, `URGENT`), in-app notification drawer, read/unread tracking, extensible SMTP/SMS hooks.
- **User Roles:** Super Admin (Global), Principal (Global), HOD (Dept Circulars), Faculty (Section Notices), All Roles (Receive & Read).
- **Database Dependencies:** `notifications`, `notification_recipients`, `users`.
- **Backend Responsibilities:** Batch dispatch notifications to recipient junction table; handle background delivery dispatch without blocking HTTP responses.
- **Frontend Components:** `NotificationComposerModal`, `NotificationPopover`, `NotificationFeedList`, `AlertBadgeCounter`.
- **API Endpoints:**
  - `POST /api/v1/notifications` (Compose & broadcast notice).
  - `GET /api/v1/notifications/my-feed` (Fetch active user notifications).
  - `PATCH /api/v1/notifications/:id/read` (Mark notification as read).
  - `DELETE /api/v1/notifications/:id` (Dismiss notification).

---

### 18. AI Assistant Module
- **Purpose:** Provide students and faculty with an intelligent academic companion that answers syllabus questions, clarifies regulations, and computes attendance margins using only authorized data.
- **Main Features:** Natural language conversational interface, verified syllabus answers, zero hallucination guardrails, personalized attendance buffer calculator, citation of official institutional regulations.
- **User Roles:** Student (Personal Assistant), Faculty (Mentor Review), Super Admin (System Monitoring).
- **Database Dependencies:** `ai_chat_sessions`, `ai_chat_messages`, `students`, `subjects`, `attendance_records`, `examinations`.
- **Backend Responsibilities:** Intercept user query; deterministically fetch student's current academic status from MySQL; query local RAG index for official syllabus chunks; sanitize prompt; call AI Provider (Gemini/OpenAI/Ollama); validate and stream response.
- **Frontend Components:** `AIChatDrawer`, `MessageBubble`, `SyllabusCitationCard`, `PromptSuggestionsBar`.
- **API Endpoints:**
  - `POST /api/v1/ai/assistant/chat` (Send query & receive streaming response).
  - `GET /api/v1/ai/assistant/sessions` (List student's past chat threads).
  - `GET /api/v1/ai/assistant/sessions/:id` (Fetch conversation history).

---

### 19. Reports and Analytics Module
- **Purpose:** Empower institutional leaders with aggregate academic insights, accreditation compliance metrics, and downloadable administrative reports.
- **Main Features:** Departmental performance benchmarking, semester pass percentage trends, continuous attendance distributions, fee recovery rates, 1-click CSV/Excel data export.
- **User Roles:** Super Admin (All Reports), Principal (Executive Reports), HOD (Department Reports), Faculty (Class Level Reports).
- **Database Dependencies:** All relational tables (`students`, `attendance_records`, `marks`, `fee_payments`, `faculty`).
- **Backend Responsibilities:** Execute optimized aggregate queries utilizing composite indexes; stream heavy Excel exports using `ExcelJS` to maintain low server memory overhead.
- **Frontend Components:** `ExecutiveAnalyticsDashboard`, `AttendanceDistributionChart`, `PassRateHistogram`, `ReportExportCenter`.
- **API Endpoints:**
  - `GET /api/v1/reports/attendance/aggregate` (Department attendance trends).
  - `GET /api/v1/reports/academics/pass-rate` (Exam pass/fail distribution).
  - `GET /api/v1/reports/fees/collection-summary` (Fee collection trends).
  - `GET /api/v1/reports/export/:reportType` (Stream Excel file download).

---

### 20. User Management Module
- **Purpose:** Centralize account provisioning, credential management, identity lifecycle, and security lockout policies.
- **Main Features:** User creation, password resets, account activation, status toggle (`ACTIVE`, `SUSPENDED`, `PENDING_VERIFICATION`), failed login tracking, lockout threshold management.
- **User Roles:** Super Admin (Full CRUD), Principal (Read Only).
- **Database Dependencies:** `users`, `roles`, `user_sessions`.
- **Backend Responsibilities:** Enforce bcrypt password hashing (12 rounds); manage login attempt counters; revoke active sessions upon suspension.
- **Frontend Components:** `UserRosterTable`, `UserCreateModal`, `PasswordResetModal`, `AccountStatusBadge`.
- **API Endpoints:**
  - `GET /api/v1/users` (List users with role and status filters).
  - `POST /api/v1/users` (Provision new user).
  - `PUT /api/v1/users/:id` (Update user demographic details).
  - `PATCH /api/v1/users/:id/status` (Suspend or activate user).
  - `POST /api/v1/users/:id/reset-password` (Trigger admin password reset).

---

### 21. Role and Permission Management Module
- **Purpose:** Administer granular Role-Based Access Control (RBAC) permissions across system modules.
- **Main Features:** Role catalog (`SUPER_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, `STUDENT`, `ADMINISTRATIVE_STAFF`, `ACCOUNTANT`, `LIBRARIAN`), permission matrix, granular capability toggles (e.g. `ATTENDANCE_RECORD_CREATE`, `MARKS_ENTRY`).
- **User Roles:** Super Admin (Full Access).
- **Database Dependencies:** `roles`, `permissions`, `role_permissions`.
- **Backend Responsibilities:** Synchronize role-permission junction records; invalidate active cached permission sets upon updates.
- **Frontend Components:** `RolePermissionMatrix`, `RoleModal`, `PermissionBadgeList`.
- **API Endpoints:**
  - `GET /api/v1/roles` (List all roles).
  - `GET /api/v1/permissions` (List all granular permissions).
  - `GET /api/v1/roles/:id/permissions` (Fetch mapped permissions for role).
  - `PUT /api/v1/roles/:id/permissions` (Update permission mappings).

---

### 22. System Settings Module
- **Purpose:** Manage global institutional configurations, branding, term policies, and system parameters.
- **Main Features:** College name, address, contact email, logo upload, attendance minimum threshold (default 75%), grading scale definitions, currency symbols, session timeout settings.
- **User Roles:** Super Admin (Full Access), Principal (Read Only).
- **Database Dependencies:** `users`, institutional master tables.
- **Backend Responsibilities:** Persist application settings in secure environment or configuration store; enforce validation on institutional parameters.
- **Frontend Components:** `SettingsTabsLayout`, `GeneralSettingsForm`, `AcademicPolicyForm`, `BrandingUploadDropzone`.
- **API Endpoints:**
  - `GET /api/v1/settings` (Fetch system settings).
  - `PUT /api/v1/settings` (Update system settings).

---

### 23. Audit Logs Module
- **Purpose:** Provide an immutable, forensically verifiable compliance ledger of all administrative, financial, and security actions.
- **Main Features:** Action log (`action`, `entity_type`, `entity_id`, `ip_address`, `user_agent`, `changes` JSON diff, timestamp), filter by user, entity, date range, action type.
- **User Roles:** Super Admin (Read All), Principal (Read Summary).
- **Database Dependencies:** `audit_logs`, `users`.
- **Backend Responsibilities:** Automated insertion into `audit_logs` within transaction wrappers; strict read-only access (no `UPDATE` or `DELETE` endpoints exist).
- **Frontend Components:** `AuditLogTable`, `JSONDiffViewerModal`, `AuditLogFilterToolbar`.
- **API Endpoints:**
  - `GET /api/v1/audit-logs` (Paginated list of audit events).
  - `GET /api/v1/audit-logs/:id` (Detailed JSON diff of modifications).
  - `GET /api/v1/audit-logs/export` (Export audit trail to CSV/Excel).

