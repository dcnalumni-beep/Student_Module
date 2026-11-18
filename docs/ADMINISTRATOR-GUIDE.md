# STUDENT MODULE — ADMINISTRATOR HANDBOOK
## Comprehensive System Administration, Operations & Security Manual

**Project Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 20 Authoritative Master Documentation)  
**Target Roles:** System Administrator (`SUPER_ADMIN`), College Principal (`PRINCIPAL`), IT Operations Lead  

---

## 1. INTRODUCTION & ARCHITECTURAL OVERVIEW

The **Student Module ERP** is an enterprise-grade academic management and predictive analytics platform engineered for autonomous colleges and universities.

### High-Level Topology
```
[ Institutional Browser / Mobile Client ]
                   │
                   ▼ (HTTPS / WSS / Port 443)
        [ Nginx Reverse Proxy ]
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
[ Node.js API Gateway ]   [ Static Frontend SPA ]
  (:3000 / PM2 Cluster)     (/var/www/dist)
        │
   ┌────┴─────────────────────┐
   ▼                          ▼
[ MySQL 26.10 / 8.4 LTS ]   [ Python FastAPI AI ]
  (:3306 Relational DB)       (:8000 Scikit-Learn + RAG)
```

---

## 2. USER ACCOUNT LIFECYCLE & ACCESS CONTROL (RBAC)

### 2.1 The 8 Institutional User Roles
1. `SUPER_ADMIN`: Unrestricted platform access; user provisioning, audit inspection, and global system parameters.
2. `PRINCIPAL`: Institutional oversight, academic approvals, executive analytics, and global emergency circular broadcasts.
3. `HOD`: Departmental administrative head; faculty allocations, student progress oversight, and condonation approvals.
4. `FACULTY`: Course instructors; attendance roll-call, assignment publishing & grading, and internal marks submission.
5. `STUDENT`: Enrolled undergraduates/postgraduates; timetable, attendance register, marks transcripts, fee payments, and AI study co-pilot.
6. `ACCOUNTANT`: Institutional bursar; fee structures, student dues assessment, idempotent payments, and defaulter tracking.
7. `LIBRARIAN`: Resource center management; ISBN book cataloging, circulation loans/returns, and overdue fine collection.
8. `ADMINISTRATIVE_STAFF`: Academic registrar; student onboarding, enrollment verification, and document authenticity reviews.

### 2.2 Security Policies
- **Password Complexity:** Minimum 8 characters, requiring at least 1 uppercase letter, 1 lowercase letter, 1 digit, and 1 special symbol. Hashed via Bcrypt with 12 salt rounds (`$2a$12$`).
- **Brute-Force Protection:** 5 consecutive failed login attempts automatically lock the account for 15 minutes (`locked_until`).
- **Administrative Unlock Command:**
  ```sql
  UPDATE users 
  SET failed_login_attempts = 0, locked_until = NULL 
  WHERE email = 'user@institution.edu';
  ```

---

## 3. ACADEMIC HIERARCHY SETUP WORKFLOW

To configure a new academic term, execute operations in the following order:

```mermaid
flowchart TD
    Step1[1. Create Department] --> Step2[2. Define Degree Course]
    Step2 --> Step3[3. Set Academic Year & Semesters]
    Step3 --> Step4[4. Create Cohort Batch & Class Sections]
    Step4 --> Step5[5. Catalog Subjects & Syllabus Credits]
    Step5 --> Step6[6. Allocate Teaching Faculty]
    Step6 --> Step7[7. Build Collision-Free Timetable]
```

1. **Department:** Set department code (e.g., `CSE`), name, and assign an active HOD faculty member.
2. **Degree Course:** Link course (e.g., `B.E. Computer Science & Engineering`) to the department with duration in years.
3. **Academic Year & Semesters:** Define calendar span (e.g., `2026-2027`) and create odd/even semester nodes with start and end dates.
4. **Sections:** Create cohort divisions (e.g., `Section A`, `Section B`) with student capacity caps.
5. **Subjects:** Define theory and practical papers, credit weightings (e.g., 4 credits for theory, 2 for lab), and maximum marks.
6. **Faculty Allocation:** Map primary faculty instructors and optional secondary instructors to subjects and sections.
7. **Timetable Scheduling:** Schedule weekly period slots. The built-in tri-factor collision engine ensures zero room, faculty, or section double-booking conflicts.

---

## 4. FINANCIAL LEDGER & FEE OPERATIONS

- **Double-Entry Accuracy:** All monetary operations utilize `decimal.js` with exact 2-decimal precision. Floating-point types are strictly forbidden.
- **Payment Processing:** All incoming payment requests require an `X-Idempotency-Key` header. Duplicate submissions within 24 hours are deduplicated safely without double-charging.
- **Compensating Refunds:** Excess payments or bursary reversals are recorded as compensating refund transactions, maintaining an immutable ledger trail.
- **Defaulter Auditing:** Defaulter rosters can be filtered by overdue days ($>30$, $>60$, $>90$ days) to trigger automated SMS/email fee reminders.

---

## 5. PROCESS MANAGEMENT (PM2) & SYSTEM SUPERVISION

The ERP processes are managed via PM2 in `ecosystem.config.js`:

```bash
# Start all microservices in production mode
pm2 start ecosystem.config.js --env production

# Inspect real-time status and memory consumption
pm2 status

# Tail combined application logs
pm2 logs

# Graceful zero-downtime rolling reload
pm2 reload studentmodule-api

# Save PM2 state across system reboots
pm2 save
pm2 startup
```

---

## 6. BACKUP & DISASTER RECOVERY PROCEDURES

### 6.1 Executing Scheduled Backups
- **Windows Laptop:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\backup_database.ps1
  ```
- **Linux College Server:**
  ```bash
  bash scripts/backup_database.sh
  ```

### 6.2 Disaster Recovery Database Restore
- **Windows Laptop:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\restore_database.ps1 -BackupFile "database\backups\studentmodule_db_20261112.zip"
  ```
- **Linux College Server:**
  ```bash
  bash scripts/restore_database.sh /var/backups/studentmodule/studentmodule_db_20261112.sql.gz
  ```

---

## 7. PRODUCTION SECURITY POLICIES & AUDITING COMPLIANCE

- **Immutable Audit Logging:** Every privileged administrative modification (marks update, attendance override, fee discount, role adjustment) writes an unalterable record to `audit_logs` capturing `user_id`, `action`, `resource`, `ip_address`, and `user_agent`.
- **Perimeter Encryption:** Transport security mandates TLS 1.2/1.3 with Strict-Transport-Security (`HSTS: max-age=31536000; includeSubDomains; preload`).
- **Cryptographic Storage:** Student national identity documents (Aadhaar / Passport) in the document vault are stored under randomized non-sequential UUIDs with access restricted via authenticated streaming endpoints.

