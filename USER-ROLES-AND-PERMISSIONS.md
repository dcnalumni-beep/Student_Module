# Student Module — AI-Powered Student Management System
## MASTER USER ROLES & ACCESS CONTROL (RBAC) SPECIFICATION

**Document Identifier:** `USER-ROLES-AND-PERMISSIONS.md`  
**Official Project Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**)  
**Project Workspace:** `D:\STUDENT_MODULE`  
**Authoritative Architectural Phase:** **Phase 1 — Complete System Architecture Design**  
**Authoritative Date:** November 2026  

---

### 1. Multi-Level Scoped RBAC Architecture

The Student Module enforces a **Multi-Level Scoped Role-Based Access Control (RBAC)** architecture that evaluates access beyond simple integer role checks:

```
[ Incoming Request ]
         │
         ▼
[ 1. Authentication Layer ] ──> Is active JWT valid and unexpired? Is account ACTIVE (not suspended/locked)?
         │
         ▼
[ 2. Role Membership ]      ──> Does user persona possess baseline role capability?
         │
         ▼
[ 3. Granular Permission ]  ──> Does role possess specific operational capability (e.g. MARKS_ENTRY)?
         │
         ▼
[ 4. Scope & Jurisdiction ] ──> Does actor possess jurisdiction over target resource?
                                - Department Scope: Is target department_id == user.department_id?
                                - Section Scope: Is faculty allocated to subject/section in timetable?
                                - Ownership Scope: Does student_id == session.student_id?
         │
         ▼
[ Authorized Execution ]
```

---

## 2. Institutional Role Personas (8 Roles)

```
+----+----------------------+-----------------------------------------------------------------------------------------+
| #  | Role Code            | Institutional Persona & Administrative Jurisdiction                                     |
+----+----------------------+-----------------------------------------------------------------------------------------+
| 1  | SUPER_ADMIN          | IT & Infrastructure Owner. Unrestricted read/write across all modules and tables.       |
| 2  | PRINCIPAL            | Executive Institutional Leader. Macro-level read access, approvals, and circulars.      |
| 3  | HOD                  | Head of Department. Operational control restricted strictly to their department.        |
| 4  | FACULTY              | Teaching Instructor. Workload limited to allocated subjects, sections, and mentees.    |
| 5  | STUDENT              | Academic Beneficiary. Data strictly isolated to their own personal academic records.   |
| 6  | ADMINISTRATIVE_STAFF | Registrar & Admissions Officer. Student enrollment, demographics, and certificates.     |
| 7  | ACCOUNTANT           | Financial Officer. Fee structures, dues, collections, receipts, and refund ledgers.     |
| 8  | LIBRARIAN            | Library Officer. Book inventory, circulation checkouts, returns, and overdue fines.     |
+----+----------------------+-----------------------------------------------------------------------------------------+
```

---

## 3. Comprehensive 23-Module Role Permission Matrix

The table below defines access levels across all 23 modules for each role:
- **CRUD:** Full Create, Read, Update, Delete.
- **R:** Read-Only access.
- **Own:** Access restricted to user's own records.
- **Dept:** Access restricted to user's assigned department.
- **Assign:** Access restricted to allocated subjects/classes.
- **-:** No access permitted.

| # | System Module | Super Admin | Principal | HOD | Faculty | Student | Admin Staff | Accountant | Librarian |
| :-: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **Dashboard** | Full Metrics | Macro Exec | Dept Stats | Class Stats | Own Portal | Admission KPI | Finance KPI | Library KPI |
| **2** | **Student Management** | CRUD | R (All) | CRUD (Dept)| R (Assign) | R (Own Bio) | CRUD (Admit) | R (Dues) | R (Card) |
| **3** | **Faculty Management** | CRUD | R (All) | Manage Dept| R (Self/Peers)| R (Instruct) | R (Directory)| - | - |
| **4** | **Department Management**| CRUD | R (All) | R (Dept) | R (Dept) | R (Enrolled)| R (All) | R (All) | R (All) |
| **5** | **Course Management** | CRUD | R (All) | R (Dept) | R (Dept) | R (Enrolled)| R (All) | R (All) | - |
| **6** | **Subject Management** | CRUD | R (All) | CRUD (Dept)| R (Assign) | R (Enrolled)| R (All) | - | - |
| **7** | **Academic Year** | CRUD | R / Activate | R (All) | R (All) | R (Current) | R (All) | R (All) | R (All) |
| **8** | **Semester Management** | CRUD | R (All) | R (Dept) | R (Assign) | R (Current) | R (All) | R (All) | - |
| **9** | **Section Management** | CRUD | R (All) | CRUD (Dept)| R (Assign) | R (Own Sec) | CRUD (Assign)| - | - |
| **10** | **Timetable Management**| CRUD | R (All) | CRUD (Dept)| R (Assign) | R (Own Sec) | R (All) | - | - |
| **11** | **Attendance Management**| Audit (All)| R (All) | Audit (Dept)| CRUD (Assign)| R (Own Log) | R (Reports) | - | - |
| **12** | **Examination** | CRUD | Approve (All)| CRUD (Dept)| R (Invigil) | R (Hall Ticket)| R (Schedule)| - | - |
| **13** | **Results & Grades** | Audit (All)| Publish (All)| Lock (Dept)| Entry (Assign)| R (Published)| R (Cards) | - | - |
| **14** | **Assignments** | Audit (All)| R (All) | Audit (Dept)| CRUD (Assign)| Submit (Own)| - | - | - |
| **15** | **Fees Management** | CRUD | R (Financial)| R (Dept Dues)| - | R (Own Dues) | R (Verify) | Full CRUD | - |
| **16** | **Library Management** | CRUD | R (All) | R (Catalog)| Borrow (Own)| Borrow (Own)| - | R (Fines) | Full CRUD |
| **17** | **Notifications** | Global CRUD | Global CRUD | Dept CRUD | Section CRUD| R (Targeted)| Circulars | Fee Alerts | Overdue Alert|
| **18** | **AI Assistant** | Monitor | Analytics | Mentee Alert| Mentor Assist| Chat (Own) | - | - | - |
| **19** | **Reports & Analytics** | Full Export | Executive | Dept Reports| Class Reports| - | Admission Rep| Finance Rep | Library Rep |
| **20** | **User Management** | Full CRUD | R (All) | - | - | - | - | - | - |
| **21** | **Role & Permissions** | Full CRUD | - | - | - | - | - | - | - |
| **22** | **System Settings** | Full CRUD | R (All) | - | - | - | - | - | - |
| **23** | **Audit Logs** | Full Read | Read Summary| Read (Dept) | - | - | - | Read (Fin) | - |

---

## 4. Granular Permission Codes Inventory

Permissions are cataloged into module domains:

### 4.1 Identity & Access Control
- `USER_CREATE`: Provision user accounts.
- `USER_READ`: Inspect user directory.
- `USER_UPDATE`: Modify profile and status.
- `USER_DELETE`: Deactivate accounts.
- `ROLE_MANAGE`: Configure roles and permission assignments.

### 4.2 Institutional Structure
- `DEPT_MANAGE`: Create, update, or deactivate academic departments.
- `DEPT_READ`: View departmental hierarchy.
- `COURSE_MANAGE`: Administer degree programs.
- `COURSE_READ`: View course curricula.
- `CALENDAR_MANAGE`: Configure academic years, semesters, batches, sections.
- `CALENDAR_READ`: View academic calendar.

### 4.3 Student & Faculty Life
- `STUDENT_CREATE`: Register admitted students.
- `STUDENT_READ`: View student demographic records.
- `STUDENT_UPDATE`: Modify student profiles.
- `STUDENT_DELETE`: Transition student admission status.
- `STUDENT_PROMOTED_SIGN`: HOD sign-off for semester progression.
- `STUDENT_ENROLLMENT_READ`: View student term progression history.
- `FACULTY_CREATE`: Register teaching employees.
- `FACULTY_READ`: View faculty profiles.
- `FACULTY_UPDATE`: Update designations and qualifications.
- `FACULTY_ALLOCATION_MANAGE`: Assign faculty to departments, subjects, sections.

### 4.4 Curriculum & Timetable
- `SUBJECT_MANAGE`: Configure course units, credits, mark distributions.
- `SUBJECT_READ`: Inspect syllabus units.
- `TIMETABLE_CREATE`: Draft weekly period grids.
- `TIMETABLE_READ`: View timetables.
- `TIMETABLE_APPROVE`: Formally activate timetable versions.

### 4.5 Attendance & Assessments
- `ATTENDANCE_SLOT_RESERVE`: Reserve period slots for roll-calls.
- `ATTENDANCE_RECORD_CREATE`: Submit daily/subject-wise attendance.
- `ATTENDANCE_RECORD_UPDATE`: Rectify attendance entries.
- `ATTENDANCE_READ`: Inspect attendance records.
- `ATTENDANCE_AUDIT`: Audit attendance and generate shortage warnings (<75%).
- `EXAM_MANAGE`: Create examination series.
- `EXAM_READ`: Inspect exam schedules.
- `EXAM_SCHEDULE_MANAGE`: Publish subject exam dates and timings.
- `MARKS_ENTRY`: Input raw exam scores.
- `MARKS_UPDATE`: Modify scores before lock.
- `MARKS_LOCK`: HOD formal approval and locking of marks.
- `MARKS_PUBLISH`: Principal formal release of report cards.
- `MARKS_READ`: View scorecards and GPA/CGPA.

### 4.6 Coursework & Submissions
- `ASSIGNMENT_CREATE`: Publish coursework assignments.
- `ASSIGNMENT_READ`: View assignments.
- `ASSIGNMENT_SUBMIT`: Upload student coursework.
- `ASSIGNMENT_GRADE`: Evaluate submissions and award marks.

### 4.7 Finance & Library
- `FEE_STRUCTURE_MANAGE`: Configure fee terms and quotas.
- `FEE_DUES_MANAGE`: Assess dues and apply concessions.
- `FEE_PAYMENT_COLLECT`: Record payments and issue receipts.
- `FEE_REFUND_PROCESS`: Issue compensating refunds.
- `FEE_READ`: View financial ledger.
- `LIBRARY_BOOK_MANAGE`: Catalog library books.
- `LIBRARY_BOOK_READ`: Browse library books.
- `LIBRARY_CIRCULATION`: Issue/return books and assess fines.

### 4.8 Governance & AI
- `DOCUMENT_UPLOAD`: Upload identity proofs.
- `DOCUMENT_VERIFY`: Review and approve uploaded credentials.
- `DOCUMENT_READ`: View verified certificates.
- `NOTIF_BROADCAST_GLOBAL`: Publish college-wide notices.
- `NOTIF_BROADCAST_DEPT`: Publish departmental announcements.
- `NOTIF_READ`: View notifications.
- `AUDIT_READ`: Inspect compliance audit trail.
- `AI_CHAT_ACCESS`: Conversational academic assistant.
- `AI_STUDY_PLAN_GENERATE`: Generate personalized revision schedules.
- `AI_INSIGHTS_READ`: Inspect predictive risk scores and early interventions.

---

## 5. Security & Authentication Protocols

### 5.1 JWT Token Architecture
```javascript
// Access Token Payload (15-Minute Expiry)
{
  "sub": 1045,                    // User ID
  "role": "FACULTY",              // Primary Role Code
  "roleId": 4,                    // Role ID
  "departmentId": 2,              // Department Scope (NULL for global roles)
  "facultyId": 88,                // Specific Entity Reference ID
  "permissions": [                // Compressed Permitted Action Codes
    "ATTENDANCE_RECORD_CREATE",
    "MARKS_ENTRY",
    "ASSIGNMENT_CREATE"
  ],
  "iat": 1731400000,
  "exp": 1731400900
}
```

### 5.2 Account Lockout & Protection Policies
1. **Lockout Threshold:** 5 consecutive failed login attempts automatically lock the account for 30 minutes (`locked_until = NOW() + INTERVAL 30 MINUTE`).
2. **Failed Attempt Reset:** A successful login immediately resets `failed_login_attempts = 0`.
3. **Session Invalidation:** Administrative deactivation (`status = 'SUSPENDED'`) immediately deletes all active session rows in `user_sessions`, revoking refresh capabilities.
4. **Initial Administrator Rotation:** Bootstrap administrator account is initialized in `PENDING_VERIFICATION` status with password login locked. The setup CLI mandates setting a secure password on activation.

