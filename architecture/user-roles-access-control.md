# EduSphere: AI-Powered Student Management System
## Supplementary Document: User Roles & Access Control (RBAC) Specification

---

### 1. Role-Based Access Control (RBAC) Architecture

EduSphere implements a **Multi-Level Scoped Role-Based Access Control (RBAC)** model. Rather than checking a simple integer level or string equality on every endpoint, the authorization engine enforces:
1. **Role Membership:** Identifies user persona (`SUPER_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, `STUDENT`, `PARENT`).
2. **Granular Permissions:** Specific operational privileges mapped to roles in `role_permissions` (e.g., `STUDENT_CREATE`, `MARKS_UPDATE`, `ATTENDANCE_RECORD`).
3. **Institutional Scope / Ownership Enforcement:** Verifies that the actor has jurisdiction over the target resource (e.g., an HOD can only modify records within their assigned department; a faculty member can only mark attendance for their allocated subject/section; a student can only view their own records).

---

### 2. Comprehensive Role Permission Matrix

| Module / Resource | Super Admin | Principal | Head of Dept (HOD) | Faculty Member | Student | Parent |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **User & Role Management** | Full CRUD | Read Only | None | None | None | None |
| **Departments & Courses** | Full CRUD | Read Only | Read Dept/Course | Read Assigned | Read Enrolled | Read Ward |
| **Student Profiles** | Full CRUD | Read All | CRUD (Dept Only) | Read Assigned | Read Self, Update Bio | Read Ward Profile |
| **Faculty Profiles** | Full CRUD | Read All | Read Dept, Assign Workload | Read Self / Peers | Read Instructors | None |
| **Attendance Logging** | Full CRUD | Read All | Read & Audit Dept | Create & Update Assigned | Read Self Roster | Read Ward Roster |
| **Attendance Shortage Alerts**| Full Config | Review All | Review Dept | Trigger Assigned | View Self Alerts | Receive Alerts |
| **Exam Schedules** | Full CRUD | Approve All | Create Dept Exams | Read Assigned | Read Enrolled | Read Ward Exams |
| **Marks & Grading** | Audit / Lock | Review All | Review & Lock Dept | Enter & Update Assigned | Read Published Self | Read Published Ward |
| **GPA / CGPA Calculation** | System Job | View Analytics | View Dept Analytics | View Assigned Classes | View Self GPA/CGPA | View Ward GPA/CGPA |
| **Timetables & Slots** | Full CRUD | Read All | CRUD (Dept Timetable) | Read Assigned | Read Class Schedule | Read Ward Schedule |
| **Assignments** | Audit Only | Read All | Audit Dept | Full CRUD (Assigned) | Submit Work | View Deadlines |
| **Fee Structures & Dues** | Full CRUD | Read All | Read Dept Stats | None | Read Self Dues | Read & Pay Ward Dues |
| **Library Books & Checkout**| Full CRUD | Read All | Read Catalog | Read Catalog, Borrow | Read Catalog, Borrow | None |
| **Institutional Notices** | Global CRUD | Global CRUD | Dept-Level CRUD | Section-Level CRUD | Read Targeted | Read Targeted |
| **Audit Logs** | Read All | Read Summary | Read Dept Audit | None | None | None |
| **AI Academic Assistant** | System Config | View Aggregate | View Dept Insights | Mentor Dashboard | Personal Chat | None |
| **AI Study Planner** | System Config | None | None | None | Generate & View | None |

---

### 3. Detailed Role Personas & Administrative Scope

#### 3.1 Super Admin (System & Infrastructure Owner)
- **Dashboard:** System health, active database connections, error logs, user provisioning queue, database backup status.
- **Data Visibility:** Institution-wide, unrestricted view across all database tables.
- **Create:** User accounts, roles, departments, system configurations, fee structures.
- **Read:** All records, system audit logs, database connection metrics.
- **Update:** Global configurations, user status (Active/Suspended), password resets.
- **Delete:** Soft deletion of invalid user records or mistaken configuration entries.
- **Administrative:** Run database migrations, trigger manual backups, manage system permissions, inspect audit logs.

#### 3.2 Principal (Executive Institutional Leader)
- **Dashboard:** Macro-level institutional overview (total student enrollment, cross-department attendance comparison, overall pass/fail rates, fee recovery metrics, faculty workload balance).
- **Data Visibility:** Read-only visibility across all departments, courses, faculty, and student cohorts.
- **Create:** Institution-wide circulars and announcements.
- **Read:** All academic performance reports, attendance analytics, departmental benchmarks, and fee collection summaries.
- **Update:** Formal approval of final semester examination results and policy updates.
- **Delete:** None.
- **Administrative:** Oversight over all academic departments, ability to broadcast urgent college alerts.

#### 3.3 Head of Department (HOD - Departmental Administrator)
- **Dashboard:** Department-specific operational metrics (enrolled students, faculty workload allocation, daily departmental attendance %, unassigned subjects, at-risk students flagged by AI).
- **Data Visibility:** Restricted strictly to their own department (e.g. Computer Science).
- **Create:** Faculty subject allocations, department timetable schedules, internal exam timetables, department announcements.
- **Read:** All students, faculty, attendance, marks, and assignments belonging to their department.
- **Update:** Student section transfers, timetable adjustments, internal mark verifications and locking.
- **Delete:** Deletion of unapproved department draft timetables or assignment templates.
- **Administrative:** Departmental timetable validation, faculty workload balancing, student leave approval.

#### 3.4 Faculty Member (Educator & Mentor)
- **Dashboard:** Daily teaching schedule (periods, rooms, subjects), pending assignment submissions awaiting grading, upcoming internal tests, class attendance tracker.
- **Data Visibility:** Limited to subjects, sections, and students assigned to them in `faculty_subject_allocations`.
- **Create:** Attendance sessions, assignments, raw internal marks, class notices.
- **Read:** Student rosters for assigned sections, student assignment submissions, syllabus documents.
- **Update:** Attendance status within allowable correction window (e.g. 24 hours), assignment scores, feedback remarks, internal marks before submission lock.
- **Delete:** Draft assignments.
- **Administrative:** Marking daily roll-calls, triggering attendance shortage warnings, recommending academic support for struggling students.

#### 3.5 Student (Core Academic Beneficiary)
- **Dashboard:** Real-time attendance percentage gauge (with visual warning if <75%), current GPA/CGPA card, weekly timetable grid, upcoming exam schedules, pending assignments with due dates, floating AI Academic Assistant.
- **Data Visibility:** Strictly limited to their own personal academic record (`student_id = session.student_id`).
- **Create:** Assignment file submissions, AI assistant chat sessions, study plan generation requests.
- **Read:** Enrolled subject syllabi, timetable, personal attendance records, published exam marks, fee dues, library catalog and borrowed books, received notifications.
- **Update:** Personal contact details (phone, temporary address) subject to admin verification.
- **Delete:** Unsubmitted assignment drafts.
- **Administrative:** None.

#### 3.6 Parent / Guardian (Monitoring & Financial Stakeholder)
- **Evaluation & Inclusion:** Included as a restricted read-only role. Engaging parents significantly improves student attendance and accelerates fee recovery.
- **Dashboard:** Ward's real-time attendance percentage, latest internal test and semester report cards, pending fee balance with payment receipt history, urgent institutional alerts.
- **Data Visibility:** Strictly limited to their linked ward's record.
- **Create:** Fee payment transactions.
- **Read:** Ward's attendance ledger, exam grades, fee dues, payment receipts, attendance shortage notices.
- **Update:** Guardian contact details.
- **Delete:** None.
- **Administrative:** None.

---

### 4. Backend Enforcement Mechanism

Access control is enforced through a reusable Express middleware chain:

```javascript
// Example: Route definition enforcing both granular permission and department scope
router.post(
  '/departments/:departmentId/subjects/:subjectId/attendance',
  authenticateSession,
  requirePermission('ATTENDANCE_CREATE'),
  enforceDepartmentScope,
  enforceFacultySubjectAllocation,
  attendanceController.recordAttendance
);
```

1. **`authenticateSession`:** Verifies the active session in `req.session.user`.
2. **`requirePermission(code)`:** Checks if `req.session.user.permissions` includes the required permission code (or if user is `SUPER_ADMIN`).
3. **`enforceDepartmentScope`:** For HODs and Faculty, validates that `req.params.departmentId` matches `req.session.user.departmentId`.
4. **`enforceFacultySubjectAllocation`:** For Faculty, queries `faculty_subject_allocations` to confirm the teacher is actively assigned to that subject and section.

