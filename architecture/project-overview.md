# EduSphere: AI-Powered Student Management System
## Document 1: Project Overview & System Scope

---

### 1. Executive Summary

**EduSphere** is a next-generation, enterprise-grade, web-based Student Management System (SMS) and Institutional Resource Planning (ERP) platform designed specifically for higher education colleges, polytechnics, and university departments. The platform centralises academic administration, student lifecycle records, faculty workload allocation, continuous evaluation, attendance monitoring, fee tracking, timetable coordination, and institutional communication. 

In addition to traditional administrative automation, EduSphere embeds an isolated, privacy-preserving **Artificial Intelligence Subsystem** that powers:
1. An **AI Student Academic Assistant** (providing syllabus answers, timetable queries, and academic policy guidance).
2. An **AI Academic Analytics Engine** (providing early-warning identification of at-risk students based on attendance and assessment trajectories).
3. A **Personalised AI Study Planner** (generating realistic study schedules aligned with examination dates, subject difficulty, and historical performance).

EduSphere is engineered from the ground up for on-premise institutional server deployment, strict role-based data segregation, absolute data privacy, and seamless future scalability.

---

### 2. Core Vision & Institutional Objectives

Educational institutions frequently suffer from fragmented data silos: student demographic records reside in isolated spreadsheets, attendance is maintained in paper ledgers, marks are recorded in separate departmental spreadsheets, and fee payments are logged in standalone accounting software. This fragmentation leads to administrative delays, reporting errors, lack of visibility for department heads, and an inability to provide timely academic interventions to struggling students.

**Primary Objectives of EduSphere:**
- **Single Source of Truth:** Centralise all institutional records—from admission to graduation—within an ACID-compliant relational database.
- **Role-Based Operational Workflows:** Provide dedicated, intuitive workspaces for Super Admins, College Principals, Heads of Departments (HODs), Faculty Members, Students, and Parents.
- **Zero-Trust Role-Based Access Control (RBAC):** Ensure that users can only view and mutate data strictly within their authorised administrative and departmental scope.
- **Actionable Academic Intelligence:** Augment institutional administration with deterministic analytics and AI-driven insights that assist teachers in identifying students who need academic support before examinations occur.
- **Future-Proof Data Extensibility:** Guarantee robust import/export mechanisms (CSV, Excel) to ingest real student records when available, and adapt to changing institutional regulations (credits, grading systems, elective frameworks).
- **Institutional Sovereignty:** Support full on-premise deployment on institutional infrastructure without vendor lock-in or recurring mandatory cloud operational expenses.

---

### 3. Stakeholder Matrix & User Personas

| Stakeholder Role | Primary Responsibilities | Core System Needs |
| :--- | :--- | :--- |
| **Super Admin** | System infrastructure, database backups, user provisioning, global permissions, audit logs. | Master system control, security logging, configuration management, tenant administration. |
| **Principal** | Institutional oversight, inter-departmental benchmarking, policy enforcement, macro reporting. | Executive dashboards, aggregate performance analytics, institutional attendance trends, faculty workload summaries. |
| **Head of Department (HOD)** | Departmental administration, subject allocation to faculty, timetable validation, student approval workflows. | Department-scoped analytics, faculty subject assignment, curriculum tracking, student performance tracking. |
| **Faculty Member** | Daily/hourly attendance logging, internal mark entry, assignment creation, student grading, mentoring. | Rapid batch-attendance marking, mark entry spreadsheets, assignment evaluation queues, student roster access. |
| **Student** | Tracking attendance, checking internal/semester grades, viewing class timetables, submitting assignments, accessing library, AI assistant. | Intuitive mobile-responsive portal, real-time attendance percentage alerts, assignment deadlines, AI study planner. |
| **Parent / Guardian** | Monitoring student attendance, reviewing exam marks, tracking pending fees, receiving urgent notices. | Restricted read-only portal, fee payment status, attendance shortage warnings, direct alerts. |

---

### 4. System Boundaries & Scope

#### 4.1 In-Scope Capabilities
- **Institutional Hierarchy Management:** Departments, academic programs/courses (e.g., B.Tech, MCA, B.Sc), academic years, semesters, batches, and sections.
- **Identity & Access Management (IAM):** Secure authentication with session management, bcrypt password hashing, granular RBAC, and comprehensive audit trail logging.
- **Student Lifecycle Management:** Detailed personal, demographic, guardian, and academic profiles; institutional document archiving; registration number tracking.
- **Faculty & Academic Load Allocation:** Faculty profiles, departmental designations, subject allocations, and weekly teaching workload.
- **Attendance Management:** Dual-mode tracking (Daily homeroom attendance or Subject-wise slot attendance), automated percentage calculation, and low-attendance warnings (<75% threshold).
- **Examinations & Continuous Assessment:** Exam schedule publication, internal assessment tests (IATs), end-semester exams, raw mark capture, automated grade calculation (GPA/CGPA based on credit systems).
- **Timetable & Scheduling:** Conflict-free class scheduling by room, faculty, subject, and section.
- **Digital Assignment Pipeline:** Assignment distribution, student digital submission, rubric-based evaluation, and return of grades/feedback.
- **Fee Management:** Fee structure configuration by program/category, student dues calculation, manual/online payment recording, receipt generation, and defaulter tracking.
- **Library Management:** Cataloging books (ISBN, author, rack), issuing/returning transactions, due-date calculation, and overdue fine logging.
- **Institutional Communication:** Role-targeted announcements, SMS/Email notification hooks, and alert triggers.
- **AI Subsystems:** Context-constrained student academic assistant, early-warning academic risk analytics, and personalised study schedule generator.
- **Data Portability:** Structured CSV/Excel bulk import and export pipelines for student records, marks, and attendance.

#### 4.2 Out-of-Scope (Explicit Non-Goals for Phase 1)
- Biometric hardware driver integration (system accepts biometric data via API/CSV ingestion only).
- Direct payment gateway merchant underwriting (system implements clean webhook/transaction recording interfaces).
- Learning Management System (LMS) video conferencing or live video streaming infrastructure.
- Direct execution of arbitrary user SQL queries by AI models.
- Native mobile application compilation (addressed via Progressive Web App / responsive mobile web architecture).

---

### 5. High-Level Functional Capability Map

```
EduSphere Enterprise Platform
│
├── 1. Administration & Security
│   ├── User & Role Management (RBAC)
│   ├── Department & Curriculum Setup
│   ├── System Audit Logging
│   └── Data Import/Export (CSV/Excel)
│
├── 2. Core Academic Operations
│   ├── Student Record Lifecycle
│   ├── Faculty Allocation & Workload
│   ├── Timetable Conflict Resolver
│   └── Institutional Document Vault
│
├── 3. Continuous Academic Assessment
│   ├── Dual-Mode Attendance Engine
│   ├── Internal & Semester Exam Scheduling
│   ├── Marks Entry & Grade/GPA Calculation
│   └── Digital Assignment Submission & Grading
│
├── 4. Campus Services
│   ├── Fee Structure & Dues Collection
│   ├── Library Circulation & Cataloging
│   └── Multi-Channel Notification Dispatcher
│
└── 5. AI-Powered Academic Augmentation
    ├── Context-Constrained Student Assistant
    ├── At-Risk Early Warning Performance Analytics
    └── Personalised Student Study Planner
```

---

### 6. Operating Assumptions & Missing Requirements Analysis

To ensure complete architectural clarity, the following baseline assumptions and operational parameters are established:

#### 6.1 Academic Structure Assumptions
1. **Semester / Credit Framework:** The institution operates on a semester-based credit system. Each subject possesses assigned credit hours, a department owner, and an evaluation schema (internal continuous assessment weight vs end-semester exam weight, e.g., 40:60 or 50:50).
2. **Attendance Calculation Standard:** Minimum statutory attendance is set to 75%. Students below this threshold are flagged automatically for administrative action.
3. **Grading & GPA Scale:** The system supports standard 10-point cumulative grade point average (CGPA) models with configurable letter grade boundaries (O, A+, A, B+, B, C, F).

#### 6.2 Data Environment Assumptions
1. **Zero-Dataset Baseline:** No production student data is available at the start of architectural design. The database schema must be constructed according to formal 3rd Normal Form (3NF) relational requirements rather than reverse-engineered from legacy spreadsheets.
2. **Bulk Ingestion Prerequisite:** All core entities (Students, Faculty, Subjects, Fee Structures) must feature strict CSV/Excel parsing interfaces with transactional staging validation to prevent partial data ingestion errors.

#### 6.3 Missing Requirements & Architectural Mitigations
| Identified Gap / Ambiguity | Architectural Mitigation / Assumption |
| :--- | :--- |
| **Parent Portal Scope:** User prompt marks parent access as optional. | **Decision:** Architected as an active, restricted read-only role. Parents can view their ward's attendance, examination marks, and fee dues, and receive urgent notices, but have zero data modification privileges. |
| **Attendance Tracking Granularity:** Some institutions use daily homeroom attendance; others require period-wise / subject-wise attendance. | **Decision:** Database schema supports both via an `attendance_sessions` abstraction linked to either a `timetable_slot_id` (subject-wise) or a generic date/section record (daily). |
| **AI Privacy & Cloud Dependency:** On-premise institutional servers may have restricted internet or strict student data privacy mandates. | **Decision:** The AI integration layer is built with a Provider Adapter Pattern supporting Google Gemini API, OpenAI API, and local on-premise Ollama instances (e.g., Llama 3 / Mistral) with zero PII leakage. |

---

### 7. Non-Functional Requirements & Quality Attributes

1. **Security & Data Isolation:**
   - Zero SQL injection vulnerability via mandatory prepared statements.
   - Salted and stretched password hashing using `bcrypt` (work factor 12).
   - Session hijacking protection with HTTP-only, SameSite=Strict cookies and session regeneration upon privilege escalation.
   - Complete audit logging of all sensitive data access and modifications.

2. **Performance & Scalability:**
   - Sub-150ms backend response time for 95% of standard administrative REST queries under a concurrent load of 500 active users on standard institutional hardware (8 vCPUs, 16GB RAM).
   - Database connection pooling with automatic recycling and connection leak prevention.
   - Indexed queries for high-volume entities (attendance, marks, audit logs).

3. **Data Integrity & Consistency:**
   - Full ACID compliance via MySQL InnoDB engine.
   - Declarative foreign key constraints with strict referential integrity (`RESTRICT` or `CASCADE` where appropriate).
   - Atomic database transactions for multi-step mutations (e.g., fee payment recording + receipt generation; exam marks batch entry).

4. **Usability & Accessibility:**
   - Intuitive, high-density ERP interface inspired by enterprise institutional systems.
   - Full responsive support for desktop (1920x1080 to 1366x768), tablet (1024x768), and mobile viewports (375x667+).
   - Accessible color contrast, clear error feedback, and progressive data tables with search, sort, and pagination.

5. **Maintainability & Extensibility:**
   - Modular, layered architecture separating routing, controllers, business services, and database persistence.
   - Environment-variable-driven configuration across development and production environments.

