# Student Module — Database Administration & Migration Manual

**Official System Name:** **Student Module – AI-Powered Student Management System**  
**Official Database Name:** `studentmodule_db`  
**Storage Engine:** `InnoDB`  
**Default Character Set & Collation:** `utf8mb4` / `utf8mb4_unicode_ci`  
**Total Relational Entities:** Exactly **42 Tables**  
**Authoritative Architectural Source:** `architecture/database-architecture-final.md`

---

## 1. Prerequisites & Engine Compatibility

### 1.1 Supported MySQL Server Versions
The database schema has been engineered and validated for high-performance deployment across modern MySQL Server editions:
- **Active Development Server:** **MySQL Server 26.10.0** (`MySQL Community Server - GPL`, reporting `VERSION() = 26.10.0` and `version_comment = MySQL Community Server - GPL`).
- **Production Modern Release:** **MySQL Server 9.7 LTS** (Modern Innovation & LTS Line).
- **Enterprise Long Term Support:** **MySQL Server 8.4 LTS** (Enterprise Production Baseline).

> [!IMPORTANT]
> **Syntax Compatibility vs. Actual Execution Testing:**
> - **Syntax Compatibility (Phase 2.3 & 2.4):** Static code analysis verifies that all SQL DDL and DML constructs across the 13 migration files—including stored generated columns (`STORED GENERATED ALWAYS AS`), table-level `CHECK` constraints, composite foreign keys with referential actions (`ON DELETE RESTRICT/CASCADE/SET NULL`), multi-byte UTF-8 collations (`utf8mb4_unicode_ci`), and JSON data types—strictly adhere to standard MySQL SQL:2016 grammar supported by MySQL Server 26.10.0, 9.7 LTS, and 8.4 LTS.
> - **Actual Execution Testing (Phase 2.5):** Physical execution of the DDL scripts against the live MySQL server instance, testing runtime lock acquisition, disk table allocation, constraint enforcement, and seed initialization.

- **Legacy Incompatibility Warning:**
  - MySQL 5.7 and earlier versions are **STRICTLY NOT SUPPORTED**. MySQL 5.7 ignores `CHECK` constraints and lacks modern generated column optimizations.
- **Client & Connector Tools:**
  - MySQL CLI Client (`mysql`, `mysqldump`).
  - Node.js MySQL driver (`mysql2`) configured with `decimalNumbers: false` to ensure exact decimal string representation without binary float coercion.
  - MySQL Workbench / DBeaver Community.

### 1.2 Verification of Active Server Environment
Before executing DDL migrations, verify the active server engine version and environment:

```sql
SELECT 
    VERSION() AS server_version,
    @@version_comment AS version_comment,
    @@innodb_version AS innodb_version;
```
*(Confirms connection to `MySQL Community Server - GPL` on version `26.10.0`, `9.7.x`, or `8.4.x`).*

---

## 2. Environment Configuration

1. Copy `.env.example` in the project root to `.env`:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **Linux / macOS (Bash):**
     ```bash
     cp .env.example .env
     ```
2. Populate the `.env` file with institution-approved credentials:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=studentmodule_db
   DB_USER=studentmodule_app
   DB_PASSWORD=SecurePassword_2026!
   DB_CHARSET=utf8mb4
   DB_COLLATION=utf8mb4_unicode_ci
   ```
> [!CAUTION]
> Never commit `.env` or plain-text database credentials to version control.

---

## 3. Database Initialization

If `studentmodule_db` has not been initialized on the target MySQL instance, create the database with proper charset and collation:

### Windows (PowerShell)
```powershell
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS studentmodule_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Linux (Bash)
```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS studentmodule_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Application User Grant (Production Best Practice)
Avoid running the web application as the MySQL `root` user. Create a dedicated application user:
```sql
CREATE USER IF NOT EXISTS 'studentmodule_app'@'%' IDENTIFIED BY 'YourStrongAppPassword!';
GRANT SELECT, INSERT, UPDATE, DELETE ON studentmodule_db.* TO 'studentmodule_app'@'%';
FLUSH PRIVILEGES;
```

---

## 4. Migration Execution Order

Migrations must be executed strictly in ascending numeric sequence (`001` through `013`) to satisfy foreign key referential integrity constraints without cyclic dependency violations:

| Migration File | Subsystem Domain | Table Count | Tables Created |
| :--- | :--- | :---: | :--- |
| `001_create_identity_tables.sql` | Identity, Access Control & Sessions | 5 | `roles`, `permissions`, `role_permissions`, `users`, `user_sessions` |
| `002_create_institutional_tables.sql` | Institutional Structure & Hierarchy | 6 | `departments`, `courses`, `academic_years`, `semesters`, `batches`, `sections` |
| `003_create_faculty_tables.sql` | Faculty & Workload Allocations | 2 | `faculty`, `faculty_department_allocations` |
| `004_create_student_tables.sql` | Students, Progression & Parents | 4 | `students`, `student_semester_enrollments`, `parents`, `student_parent_relations` |
| `005_create_curriculum_tables.sql` | Curriculum & Teaching Allocations | 2 | `subjects`, `faculty_subject_allocations` |
| `006_create_timetable_tables.sql` | Timetables & Period Schedules | 2 | `timetables`, `timetable_slots` |
| `007_create_attendance_tables.sql` | Attendance & Concurrency Control | 3 | `attendance_slot_reservations`, `attendance_sessions`, `attendance_records` |
| `008_create_examination_tables.sql` | Examinations & Student Marks | 3 | `examinations`, `examination_schedules`, `marks` |
| `009_create_assignment_tables.sql` | Coursework & Submissions | 2 | `assignments`, `submissions` |
| `010_create_fee_tables.sql` | Fee Structures & Double-Entry Ledger | 3 | `fee_structures`, `student_fee_dues`, `fee_payments` |
| `011_create_library_tables.sql` | Library Circulation & Credentials | 3 | `library_books`, `library_transactions`, `student_documents` |
| `012_create_notification_and_audit_tables.sql` | Notifications & Compliance Audit | 3 | `notifications`, `notification_recipients`, `audit_logs` |
| `013_create_ai_tables.sql` | AI Mentorship & Risk Insights | 4 | `ai_chat_sessions`, `ai_chat_messages`, `ai_study_plans`, `ai_performance_insights` |
| **Total Schema Entities** | **Complete Relational Model** | **42** | **All 42 Approved Tables** |

---

## 5. How to Deploy the Schema on Another Computer

To deploy the schema onto another computer (e.g., local development machine or institutional staging server):

### Method A: Automated Migration Loop (Recommended)

#### Windows (PowerShell)
```powershell
# Navigate to the database directory
Set-Location -Path "database"

# Execute all 13 migrations in numerical order
Get-ChildItem -Path "migrations\*.sql" | Sort-Object Name | ForEach-Object {
    Write-Host "Applying migration: $($_.Name)" -ForegroundColor Cyan
    Get-Content $_.FullName | mysql -u root -p studentmodule_db --default-character-set=utf8mb4
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Migration $($_.Name) failed with exit code $LASTEXITCODE. Halting."
        break
    }
}

# Apply seed data (roles, permissions, admin account)
Write-Host "Applying initial seed data..." -ForegroundColor Green
Get-Content "seeds\initial_roles_permissions.sql" | mysql -u root -p studentmodule_db --default-character-set=utf8mb4

# Run verification script
Write-Host "Running schema verification..." -ForegroundColor Green
Get-Content "verify_schema.sql" | mysql -u root -p studentmodule_db
```

#### Linux / macOS (Bash)
```bash
# Navigate to the database directory
cd database

# Execute all 13 migrations in numerical order
for file in $(ls migrations/*.sql | sort); do
    echo -e "\033[0;36mApplying migration: ${file}\033[0m"
    mysql -u root -p studentmodule_db --default-character-set=utf8mb4 < "$file"
    if [ $? -ne 0 ]; then
        echo -e "\033[0;31mMigration ${file} failed! Halting.\033[0m"
        exit 1
    fi
done

# Apply seed data
echo -e "\033[0;32mApplying initial seed data...\033[0m"
mysql -u root -p studentmodule_db --default-character-set=utf8mb4 < seeds/initial_roles_permissions.sql

# Run verification script
echo -e "\033[0;32mRunning schema verification...\033[0m"
mysql -u root -p studentmodule_db < verify_schema.sql
```

---

## 6. How to Export (Backup) the Database

To take a complete, portable SQL backup of schema and data:

### Windows (PowerShell)
```powershell
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$dumpFile = "database\backups\studentmodule_backup_${timestamp}.sql"

mysqldump -u root -p `
  --default-character-set=utf8mb4 `
  --single-transaction `
  --quick `
  --routines `
  --triggers `
  studentmodule_db > $dumpFile

Write-Host "Backup created: $dumpFile" -ForegroundColor Green
```

### Linux / macOS (Bash)
```bash
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DUMP_FILE="database/backups/studentmodule_backup_${TIMESTAMP}.sql"

mysqldump -u root -p \
  --default-character-set=utf8mb4 \
  --single-transaction \
  --quick \
  --routines \
  --triggers \
  studentmodule_db > "$DUMP_FILE"

echo "Backup created: $DUMP_FILE"
```

---

## 7. How to Restore the Database on Another Server

To restore a backup dump on a target server:

### Windows (PowerShell)
```powershell
# 1. Create target database if needed
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS studentmodule_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Import SQL dump
Get-Content "database\backups\studentmodule_backup_YYYYMMDD_HHMMSS.sql" | mysql -u root -p studentmodule_db --default-character-set=utf8mb4
```

### Linux / macOS (Bash)
```bash
# 1. Create target database if needed
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS studentmodule_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Import SQL dump
mysql -u root -p studentmodule_db --default-character-set=utf8mb4 < database/backups/studentmodule_backup_YYYYMMDD_HHMMSS.sql
```

---

## 8. How to Verify Table Creation

Execute the comprehensive schema verification script:
```bash
mysql -u root -p studentmodule_db < database/verify_schema.sql
```
Or directly count the tables:
```sql
USE studentmodule_db;
SELECT COUNT(*) AS total_tables FROM information_schema.tables 
WHERE table_schema = 'studentmodule_db' AND table_type = 'BASE TABLE';
-- Must return exactly 42.
```

---

## 9. Troubleshooting Migration Failures

### 9.1 Error: `ERROR 1215 (HY000): Cannot add foreign key constraint`
- **Cause:** A referenced parent table or composite key does not exist yet, or column data types differ.
- **Resolution:** Verify that migrations are executed strictly in numerical order (`001` through `013`). Ensure composite keys like `courses(id, department_id)` have unique indexes defined before child foreign keys are added.

### 9.2 Error: `ERROR 3819 (HY000): Check constraint 'chk_...' is violated`
- **Cause:** Attempting to insert negative monetary amounts into `student_fee_dues` or `fee_payments`.
- **Resolution:** The schema enforces `amount > 0.00`, `concession_amount >= 0.00`, `paid_amount >= 0.00`, and `paid_amount <= net_payable`. All financial transactions must use positive magnitudes.

### 9.3 Error: `ERROR 3105 (HY000): The value specified for generated column 'current_student_id' in table 'student_semester_enrollments' is not allowed.`
- **Cause:** Direct SQL statements attempting to provide values for `current_student_id` or `fee_term_key`.
- **Resolution:** These columns are `STORED GENERATED ALWAYS AS (...)`. Do not pass values for them in `INSERT` or `UPDATE` queries; the MySQL engine calculates them automatically.

### 9.4 Error: `ERROR 1062 (23000): Duplicate entry '...' for key 'uq_slot_reservation'`
- **Cause:** Race condition or double-booking of the same section, date, slot number, and session type.
- **Resolution:** Table `attendance_slot_reservations` intentionally blocks duplicate period reservations. Follow the application-level transaction protocol documented in Section 5 of `architecture/database-architecture-final.md`.

---

## 10. Security & Operational Architecture Protocols

### 10.1 Secure Initial Administrator Bootstrap Protocol (F-02)
- **Zero Default Passwords:** The initial seed script (`seeds/initial_roles_permissions.sql`) provisions the root administrator account (`admin@institution.edu`) in `'PENDING_VERIFICATION'` status with an unmatchable hash prefix (`!LOCKED_BOOTSTRAP_ACCOUNT_INITIAL_SETUP_REQUIRED!`). No plain-text or default password exists.
- **One-Time Setup Activation:** Prior to system launch, the server administrator must execute the initialization CLI command:
  ```bash
  npm run setup:admin
  ```
  This command interactively prompts for or cryptographically generates a secure, high-entropy password (using `crypto.randomBytes(32)`), computes a bcrypt hash (cost factor 12), updates `users.password_hash`, and transitions `users.status` to `'ACTIVE'`.
- **Mandatory Password Rotation:** The application middleware enforces a password change on first authentication.
- **Zero Credential Logging:** Passwords and hashes are strictly forbidden from being written into logs, output streams, or version control.

### 10.2 Private Student Document Storage & Authenticated Endpoints (F-04)
- **Private Storage:** Uploaded student marksheets, certificates, and government identification (`AADHAAR_ID`, `COMMUNITY_CERTIFICATE`) must NEVER reside within public web-accessible document roots.
- **Opaque Identifiers:** The `student_documents.file_path` column must store opaque, non-enumerable UUID identifiers or cloud object storage keys (e.g. `docs/sec_7f9e8a1b-4c2d-4e8a.enc`), never literal server file paths.
- **Authenticated Streaming Retrieval:** All document downloads must route through authenticated backend endpoints (e.g. `GET /api/v1/students/:id/documents/:docId/download`) enforcing strict RBAC verification (accessible only by `SUPER_ADMIN`, the departmental `HOD`, or the owning `STUDENT`).
- **Audit Logging:** Every access and download of national identity proofs (`AADHAAR_ID`) must generate an immutable record in `audit_logs`.

### 10.3 Transactional Attendance Scope Validation Protocol (F-05)
- **Mutual Exclusion Coordination:** Table `attendance_slot_reservations` enforces period uniqueness via `uq_slot_reservation (section_id, semester_id, session_date, slot_number, session_type)`.
- **Scope Verification Invariant:**
  - For `WHOLE_SECTION` reservations, the application service layer asserts that `attendance_sessions.sub_group = 'ALL'`. Any attempt to insert partitioned subgroup sessions is rejected.
  - For `SUBGROUP_PARTITIONED` reservations, sessions must provide discrete subgroup partition labels (e.g. `'BATCH_1'`, `'BATCH_2'`) and cannot be `'ALL'`. Table `attendance_sessions` enforces uniqueness via `uq_session_subgroup (attendance_slot_id, sub_group)`.
- **Canonical Lock Ordering:** To prevent deadlocks, all multi-slot operations must acquire row locks in strict ascending order:
  $$\text{Lock Order: } (\text{section\_id}, \text{semester\_id}, \text{session\_date}, \text{slot\_number}, \text{session\_type}) \quad \text{ASC}$$
- **Lock-First Atomic Cleanup:** Before removing or rescheduling sessions, the transaction acquires an exclusive lock on the parent reservation row (`SELECT ... FOR UPDATE`), deletes the session, recounts active sessions for that reservation, and purges the parent reservation if and only if the active count equals 0.
- **Bounded Concurrency Retries:** Relational deadlocks (`1213`) or lock timeouts (`1205`) are automatically handled via 3 retry attempts with exponential jittered backoff.

### 10.4 Compensating Financial Ledger & Parent Payment Integrity (F-03)
- **Engine-Enforced Compensating Lineage:** Table `fee_payments` enforces:
  ```sql
  CONSTRAINT `chk_fp_parent_ref` CHECK (
      (`transaction_type` = 'PAYMENT' AND `parent_payment_id` IS NULL)
      OR
      (`transaction_type` IN ('REFUND', 'REVERSAL') AND `parent_payment_id` IS NOT NULL)
  )
  ```
  - Standard primary collections (`transaction_type = 'PAYMENT'`) must have `parent_payment_id IS NULL`.
  - Compensating refunds and reversals (`'REFUND'`, `'REVERSAL'`) are strictly prohibited from having a null parent reference, and foreign key `fk_fp_parent` mandates that they link to a valid, existing `fee_payments(id)`.
- **Settled Receipt Immutability:** Settle receipts permanently retain `status = 'SUCCESS'`. Refunds and reversals draw from the unified available reclaimable cash pool without mutating historical parent transaction rows.

---

## 11. Summary Checklist
- [x] Target MySQL Server is 26.10.0 / 9.7 LTS / 8.4 LTS (`InnoDB`, `utf8mb4_unicode_ci`).
- [x] Database created with `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`.
- [x] Migrations `001_` through `013_` applied in exact sequence.
- [x] Initial seed script `seeds/initial_roles_permissions.sql` applied.
- [x] Initial administrator bootstrap setup completed via secure CLI.
- [x] Exactly 42 tables verified via `verify_schema.sql`.
- [x] Zero plain-text credentials in version control or seed scripts.

