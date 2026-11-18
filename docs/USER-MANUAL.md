# STUDENT MODULE — COMPREHENSIVE USER MANUAL
## Role-Based Operating Manuals across All Institutional Stakeholders

**Project Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 20 Authoritative Master Documentation)  

---

## 1. STUDENT USER GUIDE

### 1.1 Navigating the Student Portal
Upon authentication, students are greeted by the **Personal Academic Dashboard**:
- **Cumulative CGPA Gauge:** Real-time grade point average plotted against previous semester trajectories.
- **Attendance Rate Meter:** Statutory compliance status ($\ge 75\%$ green, $65\%-74\%$ amber warning, $<65\%$ detention alert).
- **Upcoming Tasks:** Pending assignment deadlines, quiz due dates, and exam timetables.

### 1.2 Monitoring Attendance & Condonation
1. Navigate to **Academic Operations $\rightarrow$ Attendance Register**.
2. Review course-by-course attendance breakdown (classes held vs classes attended).
3. If attendance drops between $65\%$ and $74.9\%$, submit a medical certificate through the **Document Vault** within 5 business days to request Principal condonation.

### 1.3 Submitting Coursework & Assignments
1. Navigate to **Academic Operations $\rightarrow$ Coursework & Assignments**.
2. Select an active task to view rubric guidelines, prompt files, and submission deadlines.
3. Attach your solution file (`.pdf`, `.zip`, `.py`, `.java` up to 25MB) and click **Submit Assignment**.
4. Resubmissions are permitted prior to the deadline; previous versions are safely archived.

### 1.4 Checking Results & Grade Transcripts
1. Navigate to **Academic Operations $\rightarrow$ Examinations & Marks**.
2. Select the examination series (e.g., `Autonomous End Semester Nov/Dec 2026`).
3. View subject-wise internal continuous assessment marks, semester-end scores, letter grades (`O`, `A+`, `A`, `B+`, `B`, `C`, `RA`), grade points, and semester SGPA.

### 1.5 Fee Payments & Receipts
1. Navigate to **Campus Administration $\rightarrow$ Fee & Payment Ledger**.
2. Review active term tuition, lab, and hostel dues.
3. Click **Pay Online** and select UPI, Net Banking, or Credit Card.
4. Download the instant cryptographically verified PDF fee receipt.

### 1.6 AI Academic Co-Pilot & Study Planner
1. Navigate to **Intelligence & Insights $\rightarrow$ AI Academic Assistant**.
2. **Regulatory Q&A:** Ask questions about condonation rules, grading policies, or library quotas; responses include verified policy citations.
3. **Exam Study Planner:** Enter your daily study target hours (e.g. 4.5 hours) and select weak topics. The engine synthesizes a day-by-day 50/10 Pomodoro schedule.

---

## 2. FACULTY USER GUIDE

### 2.1 Daily Timetable & Schedule Inspection
1. Navigate to **Executive Dashboard**.
2. Review today's lecture schedule with verified lecture hall numbers (`LH-204`, `LH-206`) and section cohorts.

### 2.2 Taking Attendance Roll-Call
1. Navigate to **Academic Operations $\rightarrow$ Attendance Register**.
2. Select the subject, class section, period date, and slot hour.
3. Click **Launch Roll-Call Session**.
4. Default status is marked `PRESENT`; click individual student cards to toggle to `ABSENT` or `ON_DUTY`.
5. Click **Commit Attendance Register**. The system applies optimistic reservation locking to prevent concurrent double-booking.

### 2.3 Publishing Assignments & Rubric Scoring
1. Navigate to **Coursework & Assignments**.
2. Click **Create Assignment**; enter title, subject, section, submission deadline, and maximum score.
3. Once students submit, open the **Grading Grid**, review student file attachments, enter rubric marks, and add constructive feedback comments.

### 2.4 Internal Assessment Marks Entry
1. Navigate to **Examinations & Marks $\rightarrow$ Marks Entry Grid**.
2. Select the examination series (`CAT-1`, `CAT-2`, or `Lab Internal`).
3. Enter marks per student; scores are validated against maximum thresholds and passing criteria in real time.
4. Save as `DRAFT` or submit for `DEPARTMENT_PUBLICATION`.

---

## 3. HEAD OF DEPARTMENT (HOD) & PRINCIPAL GUIDE

### 3.1 Faculty Workload & Department Health
1. Navigate to **Institutional People $\rightarrow$ Faculty Directory**.
2. Audit teaching credit allocations across professors to ensure equitable distribution (12–18 credits/term).
3. Review pass percentages and distinction rates across semester cohorts.

### 3.2 Attendance Shortage Auditing & Condonation
1. Navigate to **Attendance Register $\rightarrow$ Shortage Audit**.
2. Inspect students below the statutory $75\%$ threshold.
3. Review uploaded medical documentation and approve or reject condonation requests.

### 3.3 Targeted Notice Broadcasting
1. Navigate to **Campus Administration $\rightarrow$ Notices & Circulars**.
2. Click **Broadcast Notice**.
3. Choose audience scope (`GLOBAL`, `ROLE:STUDENT`, `ROLE:FACULTY`, `DEPARTMENT:CSE`, or `SECTION`).
4. Select priority level (`NORMAL`, `URGENT`). Messages stream instantly via Server-Sent Events (SSE).

---

## 4. ACCOUNTANT & BURSAR GUIDE

### 4.1 Fee Schedule Configuration
1. Navigate to **Fee Management $\rightarrow$ Fee Structures**.
2. Define annual or semester fee schedules by department and student admission category (Merit, Management, Sports Quota).

### 4.2 Counter Payment Collection
1. Navigate to **Fee Ledger $\rightarrow$ Collect Fee**.
2. Search student by registration number (USN).
3. Enter amount collected, payment method (Cash, Demand Draft, POS, Bank Transfer), and reference number.
4. Click **Confirm Payment** to record the idempotent double-entry transaction and print receipt.

---

## 5. LIBRARIAN GUIDE

### 5.1 Book Cataloging (ISBN)
1. Navigate to **Library Circulation $\rightarrow$ Catalog Books**.
2. Add new volumes with 13-digit ISBN, title, authors, edition, total copies, and shelf rack coordinates.

### 5.2 Issuing & Returning Books
1. Search student or faculty by ID.
2. Verify existing loans against role quotas (Students: 3 books for 14 days, Faculty: 6 books for 30 days).
3. Scan volume barcode to complete loan check-out.
4. On return, the tariff engine calculates overdue fines at ₹5.00/day for late volumes.

---

## 6. ADMINISTRATIVE STAFF & REGISTRAR GUIDE

### 6.1 Student Onboarding & Enrollment
1. Navigate to **Institutional People $\rightarrow$ Student Roster**.
2. Click **Onboard Student** and complete the multi-step admission wizard:
   - Personal demographics (Legal Name, DOB, Gender, Blood Group).
   - Institutional attributes (University Seat Number / Roll No, Department, Cohort Batch, Section).
   - Parent / Guardian contact details and emergency relationship classifications.
3. The system automatically provisions a student portal account with a secure temporary password.

### 6.2 Document Verification & Vault Management
1. Navigate to **Student 360 Profile $\rightarrow$ Document Vault**.
2. Inspect uploaded Aadhaar cards, 10th/12th grade marksheets, and transfer certificates.
3. Mark documents as `VERIFIED` or flag with rejection remarks for student re-upload.

---

## 7. SYSTEM ADMINISTRATOR (`SUPER_ADMIN`) QUICK REFERENCE
For complete server configuration, PM2 cluster operations, and disaster recovery commands, refer to the authoritative [`ADMINISTRATOR-GUIDE.md`](file:///D:/STUDENT_MODULE/docs/ADMINISTRATOR-GUIDE.md).
- User Provisioning & Role Assignments: Manage `SUPER_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, `STUDENT`, `ACCOUNTANT`, `LIBRARIAN`, and `ADMINISTRATIVE_STAFF` credentials.
- Security Unlocks: Reset failed login attempts and clear brute-force lockouts (`locked_until`).
- Audit Log Inspection: Review immutable historical action trails with IP tracking.

