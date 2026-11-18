# EduSphere: AI-Powered Student Management System
## Supplementary Document: Application Modules Specification (Modules A through O)

---

### Module A: Dashboard Module

- **Purpose:** Serve as the centralized, personalized landing workspace for each authenticated user role, presenting real-time actionable metrics, alerts, and operational shortcuts.
- **Main Features:** Role-specific KPI metric cards, quick-action buttons (e.g. "Take Attendance", "Pay Fees"), urgent notification carousel, attendance shortage warning gauges, academic calendar timeline.
- **User Roles:** Super Admin, Principal, HOD, Faculty, Student, Parent.
- **Database Dependencies:** `users`, `students`, `faculty`, `attendance_records`, `marks`, `examinations`, `student_fee_dues`, `notifications`.
- **Backend Responsibilities:** Aggregate role-specific summary statistics via optimized indexed SQL queries; cache summary metrics for high-volume dashboard views.
- **Frontend Components:** `AppLayout`, `StatCard`, `AttendanceGauge`, `UpcomingExamsWidget`, `QuickActionsBar`, `NotificationFeed`.
- **API Requirements:**
  - `GET /api/v1/dashboard/metrics` (Returns role-specific KPI payload)
  - `GET /api/v1/dashboard/activities` (Recent system or academic events)

---

### Module B: Student Management Module

- **Purpose:** Maintain the authoritative institutional lifecycle record for enrolled students from admission to graduation or alumni status.
- **Main Features:** Comprehensive student profiles (personal, contact, guardian, academic history), institutional registration number generation, section assignment, document repository, bulk CSV/Excel import/export.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (CRUD Dept), Faculty (Read Assigned), Student (Read Self, Update Bio), Parent (Read Ward).
- **Database Dependencies:** `users`, `students`, `departments`, `courses`, `batches`, `sections`, `student_documents`.
- **Backend Responsibilities:** Generate unique registration numbers (`REG-YYYY-XXX`); handle document uploads via Multer; execute atomic multi-table Excel streaming ingestion; enforce departmental scoping.
- **Frontend Components:** `StudentRosterTable`, `StudentProfileView`, `RegistrationWizardModal`, `DocumentUploadDropzone`, `BulkImportModal`.
- **API Requirements:**
  - `GET /api/v1/students` (Paginated, filterable by dept/batch/section)
  - `POST /api/v1/students` (Single student registration)
  - `POST /api/v1/students/import` (Multipart/form-data CSV/Excel stream)
  - `GET /api/v1/students/:id` (Detailed profile with documents)
  - `PUT /api/v1/students/:id` (Update profile)
  - `POST /api/v1/students/:id/documents` (Upload verification certificates)

---

### Module C: Faculty Management Module

- **Purpose:** Manage teaching staff profiles, academic qualifications, departmental allocations, and track weekly teaching workload.
- **Main Features:** Faculty directory, permanent employee ID tracking, primary and cross-departmental postings, subject specialization catalog, weekly period load calculator.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), HOD (Assign Load, Read Dept), Faculty (Read Self/Peers), Student (Read Course Instructors).
- **Database Dependencies:** `users`, `faculty`, `departments`, `faculty_department_allocations`, `faculty_subject_allocations`.
- **Backend Responsibilities:** Calculate faculty weekly contact hours; ensure maximum teaching load constraints are not breached; manage cross-department teaching permissions.
- **Frontend Components:** `FacultyRosterTable`, `FacultyProfileCard`, `WorkloadMatrixGrid`, `FacultyAllocationModal`.
- **API Requirements:**
  - `GET /api/v1/faculty` (Paginated list, filterable by department)
  - `POST /api/v1/faculty` (Create faculty profile)
  - `GET /api/v1/faculty/:id/workload` (Computed weekly period slots and assigned subjects)
  - `POST /api/v1/faculty/allocations` (Assign teacher to subject/section)

---

### Module D: Attendance Management Module

- **Purpose:** Provide high-speed, dual-mode (daily homeroom and subject-wise period) attendance logging, cumulative percentage tracking, and statutory shortage enforcement.
- **Main Features:** Fast-action batch attendance recording sheet, automated cumulative percentage recalculation, statutory <75% attendance shortage alert dispatcher, monthly attendance summary sheets.
- **User Roles:** Super Admin (Audit), Principal (Read All), HOD (Review & Audit Dept), Faculty (Log & Update Assigned), Student (View Self), Parent (View Ward).
- **Database Dependencies:** `attendance_sessions`, `attendance_records`, `subjects`, `sections`, `students`, `faculty`.
- **Backend Responsibilities:** Execute atomic batch insertions for student rosters; recompute running attendance percentages; trigger automated notification events if percentage drops below 75%.
- **Frontend Components:** `AttendanceRosterSheet`, `AttendanceCalendarView`, `ShortageAlertTable`, `AttendanceReportExport`.
- **API Requirements:**
  - `GET /api/v1/attendance/roster` (Fetch student list for subject/section/date)
  - `POST /api/v1/attendance/sessions` (Submit batch attendance roll-call)
  - `GET /api/v1/attendance/students/:id/summary` (Cumulative percentage and session history)
  - `GET /api/v1/attendance/reports/shortage` (List students with <75% attendance)

---

### Module E: Examination Management Module

- **Purpose:** Coordinate institutional assessment series, including continuous internal tests (CAT/IAT), practical examinations, and end-semester university examinations.
- **Main Features:** Examination series setup, subject schedule publication, room and invigilator assignment, hall ticket generation, exam status lifecycle (Scheduled -> In Progress -> Evaluation -> Published).
- **User Roles:** Super Admin (Full CRUD), Principal (Approve/Publish), HOD (Create Dept Schedules), Faculty (View Duties), Student (View Schedule & Hall Ticket), Parent (View Ward Schedule).
- **Database Dependencies:** `examinations`, `examination_schedules`, `subjects`, `semesters`, `courses`, `academic_years`.
- **Backend Responsibilities:** Validate exam date collisions; enforce semester exam prerequisites; lock schedules once examination is underway.
- **Frontend Components:** `ExamSeriesTable`, `ExamSchedulerModal`, `HallTicketView`, `ExamCalendarGrid`.
- **API Requirements:**
  - `GET /api/v1/examinations` (List active and past exam series)
  - `POST /api/v1/examinations` (Create new examination series)
  - `POST /api/v1/examinations/:id/schedules` (Publish subject date/time schedules)
  - `GET /api/v1/examinations/:id/hall-ticket` (Generate printable student hall ticket)

---

### Module F: Marks & Grading Management Module

- **Purpose:** Digitize continuous assessment scoring, raw mark capture, rubric-based grading, automated GPA/CGPA computation, and report card publishing.
- **Main Features:** High-density spreadsheet mark entry grid for faculty, automated grade point mapping (O, A+, A, B+, B, C, F), semester GPA and cumulative CGPA calculator, mark sheet PDF generation.
- **User Roles:** Super Admin (Audit), Principal (Review All), HOD (Lock & Approve Dept Marks), Faculty (Enter & Edit Assigned), Student (View Published Marks), Parent (View Published Marks).
- **Database Dependencies:** `marks`, `examination_schedules`, `subjects`, `students`, `semesters`.
- **Backend Responsibilities:** Validate marks against `max_marks` and `passing_marks`; compute weighted credit-point sums for GPA:
  $$\text{GPA} = \frac{\sum (\text{Credits} \times \text{Grade Point})}{\sum \text{Credits}}$$
  Enforce grade locking once approved by HOD/Principal.
- **Frontend Components:** `GradebookSpreadsheet`, `StudentReportCard`, `MarksEntryModal`, `CGPATrendChart`.
- **API Requirements:**
  - `GET /api/v1/marks/schedules/:scheduleId` (Roster mark entry sheet)
  - `POST /api/v1/marks/batch` (Submit batch student marks)
  - `GET /api/v1/marks/students/:studentId/report-card` (Computed term grade report)
  - `POST /api/v1/marks/schedules/:scheduleId/lock` (HOD mark approval lock)

---

### Module G: Timetable Management Module

- **Purpose:** Design, visualize, and maintain conflict-free weekly class schedules across departments, rooms, faculty members, and student sections.
- **Main Features:** Interactive weekly schedule grid, automated collision detector (prevents double-booking teachers or classrooms in overlapping periods), printable section/faculty timetables.
- **User Roles:** Super Admin (Full Access), Principal (Read All), HOD (Create & Manage Dept), Faculty (View Assigned), Student (View Class Schedule).
- **Database Dependencies:** `timetables`, `timetable_slots`, `subjects`, `faculty`, `sections`, `semesters`.
- **Backend Responsibilities:** Execute collision detection queries before inserting or updating timetable slots (`SELECT * FROM timetable_slots WHERE faculty_id = ? AND day_of_week = ? AND start_time < ? AND end_time > ?`).
- **Frontend Components:** `WeeklyTimetableGrid`, `SlotAssignmentModal`, `RoomAvailabilityChecker`, `PrintableTimetableCard`.
- **API Requirements:**
  - `GET /api/v1/timetables/sections/:sectionId` (Weekly grid for section)
  - `GET /api/v1/timetables/faculty/:facultyId` (Personal teaching timetable)
  - `POST /api/v1/timetables/slots` (Add slot with conflict validation)
  - `DELETE /api/v1/timetables/slots/:id` (Remove slot)

---

### Module H: Assignment Management Module

- **Purpose:** Digitize homework and coursework assignments, track deadlines, enable student digital submissions, and streamline faculty grading.
- **Main Features:** Assignment publishing with document attachments, due-date countdown timers, student file submission dropzone, rubric-based scoring and qualitative feedback.
- **User Roles:** Super Admin (Audit), Principal (Read), HOD (Audit Dept), Faculty (CRUD Assigned), Student (Submit Work, View Feedback), Parent (View Deadlines).
- **Database Dependencies:** `assignments`, `submissions`, `subjects`, `sections`, `students`, `faculty`.
- **Backend Responsibilities:** Store submission files in the private vault; verify deadline compliance (tagging submissions as `'SUBMITTED'` vs `'LATE'`); manage file streaming.
- **Frontend Components:** `AssignmentListTable`, `AssignmentComposerModal`, `SubmissionDropzone`, `GradingReviewModal`.
- **API Requirements:**
  - `GET /api/v1/assignments` (Filterable by subject/section)
  - `POST /api/v1/assignments` (Publish new assignment)
  - `POST /api/v1/assignments/:id/submissions` (Student file upload)
  - `POST /api/v1/submissions/:id/grade` (Faculty award score & feedback)

---

### Module I: Fee Management Module

- **Purpose:** Structure institutional academic fees, track student fee liabilities, record installment payments, issue receipts, and manage outstanding balances.
- **Main Features:** Multi-category fee structure setup (Tuition, Lab, Library, Hostel), student fee ledger, automated receipt numbering, partial payment tracking, fee defaulter export.
- **User Roles:** Super Admin (Full CRUD), Principal (Read Financials), HOD (Read Dept Stats), Student (View Balance, Download Receipts), Parent (View Balance & Pay).
- **Database Dependencies:** `fee_structures`, `student_fee_dues`, `fee_payments`, `students`, `courses`.
- **Backend Responsibilities:** Atomic transaction handling for payments; generate unique, sequential receipt numbers (`REC-YYYY-XXXXX`); compute balance dues; generate printable PDF receipts.
- **Frontend Components:** `FeeLedgerTable`, `PaymentModal`, `ReceiptViewer`, `DefaulterListTable`, `FeeStructureConfig`.
- **API Requirements:**
  - `GET /api/v1/fees/structures` (List fee structures by course/year)
  - `GET /api/v1/fees/students/:studentId/dues` (Current balance and payment history)
  - `POST /api/v1/fees/payments` (Record installment payment and generate receipt)
  - `GET /api/v1/fees/reports/defaulters` (Filter students with outstanding balances)

---

### Module J: Library Management Module

- **Purpose:** Automate institutional library book cataloging, circulation (checkouts/returns), due-date tracking, and overdue fine accrual.
- **Main Features:** ISBN catalog search, rack location mapping, copy availability counter, 1-click book checkout/check-in, automated fine calculation for overdue loans.
- **User Roles:** Super Admin (Full CRUD), Principal (Read All), Faculty (Catalog Search, Borrow), Student (Catalog Search, Borrow History).
- **Database Dependencies:** `library_books`, `library_transactions`, `users`, `departments`.
- **Backend Responsibilities:** Enforce borrowing caps (e.g., maximum 3 books for students, 6 for faculty); calculate overdue fines automatically based on institutional daily rate.
- **Frontend Components:** `BookCatalogSearch`, `IssueReturnScannerModal`, `BorrowingHistoryTable`, `OverdueFineManager`.
- **API Requirements:**
  - `GET /api/v1/library/books` (Search by title, author, ISBN)
  - `POST /api/v1/library/transactions/issue` (Issue book to student/faculty)
  - `POST /api/v1/library/transactions/:id/return` (Process return & calculate fine)
  - `GET /api/v1/library/users/:userId/active-loans` (Active borrowed books)

---

### Module K: Notification Management Module

- **Purpose:** Deliver timely, targeted institutional communications, circulars, urgent emergency alerts, attendance shortage warnings, and exam reminders.
- **Main Features:** Multi-channel notification pipeline (In-app notification drawer, SMTP email, and SMS hooks), role and department targeting, read/unread status tracking.
- **User Roles:** Super Admin (Global), Principal (Global), HOD (Dept Circulars), Faculty (Section Notices), Student (Receive), Parent (Receive).
- **Database Dependencies:** `notifications`, `notification_recipients`, `users`.
- **Backend Responsibilities:** Batch dispatch notifications to recipient junction table; trigger background worker for SMTP/SMS deliveries without blocking API response.
- **Frontend Components:** `NotificationComposerModal`, `NotificationPopover`, `NotificationFeedList`, `AlertBadgeCounter`.
- **API Requirements:**
  - `POST /api/v1/notifications` (Compose & broadcast notice)
  - `GET /api/v1/notifications/my-feed` (Fetch active user notifications)
  - `PATCH /api/v1/notifications/:id/read` (Mark notification as read)

---

### Module L: Reports & Analytics Module

- **Purpose:** Empower institutional leaders and department heads with aggregate academic insights, accreditation compliance metrics, and downloadable administrative reports.
- **Main Features:** Real-time departmental performance benchmarking, semester pass percentage trends, continuous attendance distributions, fee recovery rates, 1-click CSV/Excel data export.
- **User Roles:** Super Admin (All Reports), Principal (Executive Reports), HOD (Department Reports), Faculty (Class Level Reports).
- **Database Dependencies:** All relational tables (`students`, `attendance_records`, `marks`, `fee_payments`, `faculty`).
- **Backend Responsibilities:** Execute optimized aggregate queries utilizing composite indexes; stream heavy Excel exports using `ExcelJS` to maintain low server memory overhead.
- **Frontend Components:** `ExecutiveAnalyticsDashboard`, `AttendanceDistributionChart`, `PassRateHistogram`, `ReportExportCenter`.
- **API Requirements:**
  - `GET /api/v1/reports/attendance/aggregate` (Department attendance trends)
  - `GET /api/v1/reports/academics/pass-rate` (Exam pass/fail distribution)
  - `GET /api/v1/reports/export/:reportType` (Stream Excel file download)

---

### Module M: AI Student Academic Assistant Module

- **Purpose:** Provide students with a 24/7 conversational academic companion that answers syllabus queries, clarifies examination rules, and computes attendance margins using only authorized institutional data.
- **Main Features:** Natural language conversational interface, verified syllabus answers, zero hallucination guardrails, personalized attendance buffer calculator, citation of official institutional regulations.
- **User Roles:** Student (Personal Assistant), Faculty (Mentor Review), Super Admin (System Monitoring).
- **Database Dependencies:** `ai_chat_sessions`, `ai_chat_messages`, `students`, `subjects`, `attendance_records`, `examinations`.
- **Backend Responsibilities:** Intercept user query; deterministically fetch student's current academic status from MySQL; query local RAG index for official syllabus chunks; sanitize prompt; call AI Provider (Gemini/OpenAI/Ollama); validate and stream response.
- **Frontend Components:** `AIChatDrawer`, `MessageBubble`, `SyllabusCitationCard`, `PromptSuggestionsBar`.
- **API Requirements:**
  - `POST /api/v1/ai/assistant/chat` (Send query & receive streaming response)
  - `GET /api/v1/ai/assistant/sessions` (List student's past chat threads)
  - `GET /api/v1/ai/assistant/sessions/:id` (Fetch conversation history)

---

### Module N: AI Academic Analytics Module

- **Purpose:** Act as an early-warning intervention engine to detect students exhibiting patterns of academic distress, falling attendance, or declining test scores before semester failures occur.
- **Main Features:** Composite academic risk scoring (Low, Moderate, High, Critical), explainable natural language intervention briefs for faculty mentors, department-wide risk distribution heatmaps.
- **User Roles:** Principal (Institutional Overview), HOD (Department Interventions), Faculty (Assigned Mentee Alerts).
- **Database Dependencies:** `ai_performance_insights`, `students`, `attendance_records`, `marks`, `subjects`.
- **Backend Responsibilities:** Run scheduled deterministic risk calculation jobs; identify students with downward score velocity; generate explainable root-cause mentor summaries via LLM; store verified insights in `ai_performance_insights`.
- **Frontend Components:** `AtRiskStudentRoster`, `RiskLevelBadge`, `MentorInterventionCard`, `AcademicTrajectoryGraph`.
- **API Requirements:**
  - `GET /api/v1/ai/analytics/at-risk` (Filterable list of flagged students by department)
  - `GET /api/v1/ai/analytics/students/:studentId/insight` (Detailed explainability note)
  - `POST /api/v1/ai/analytics/recompute` (Trigger on-demand risk analysis)

---

### Module O: AI Personalised Study Planner Module

- **Purpose:** Automatically generate structured, achievable, day-by-day revision timetables customized to each student's upcoming examination dates, weak subjects, and available daily study hours.
- **Main Features:** Interactive weekly study schedule calendar, prioritization of high-credit and low-scoring subjects, topic-level revision milestones, progress tracker.
- **User Roles:** Student (Personal Generation & Tracking), Faculty (Review Mentee Study Plan).
- **Database Dependencies:** `ai_study_plans`, `examinations`, `examination_schedules`, `marks`, `subjects`, `students`.
- **Backend Responsibilities:** Collect upcoming exam dates and student marks history; format structured prompt; enforce strict Zod JSON schema validation on the LLM's generated schedule; persist plan in `ai_study_plans`.
- **Frontend Components:** `StudyPlannerWizardModal`, `StudyCalendarView`, `RevisionTopicCard`, `DailyMilestoneCheckbox`.
- **API Requirements:**
  - `POST /api/v1/ai/study-planner/generate` (Generate plan for upcoming exam)
  - `GET /api/v1/ai/study-planner/active` (Fetch active student study schedule)
  - `PATCH /api/v1/ai/study-planner/:id/progress` (Update completed study milestones)

