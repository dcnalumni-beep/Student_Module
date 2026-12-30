# PRE-MIGRATION AUDIT & BACKUP HARDENING REPORT — DCN Student Database

**Date:** 2026-12-26  
**Stage:** Backup & Restore Script Hardening (Separate Approval Gate Before Any DB Operation)  
**Safety Confirmation:** **NO** database backup executed, **NO** database restore executed, **NO** SQL executed, **NO** migrations (`014` / `015`) executed, **NO** staged student records committed, **NO** destructive operations run, **NO** Alumni Management System changes made, **NO** secrets/keys/PII printed.

---

## Executive Summary

| Area | Status | Notes |
| --- | --- | --- |
| Prior Security Remediation (Blockers 1–3) | **`PASS`** | `43 / 43` tests passed (accepted) |
| Migrations `014` & `015` Static Review | **`PASS`** | `0` FK/index/order/collision errors vs live MySQL `26.10.0` |
| **Hardened `scripts/backup_database.ps1`** | **`PASS`** | Hardcoded password & CLI `--password=` removed; ACL temp defaults file; exit-code check; SQL footer & SHA-256 ZIP check before raw delete; outside-repo default (`D:\DB_Backups\studentmodule_db`) |
| **Hardened `scripts/restore_database.ps1`** | **`PASS`** | Hardcoded password & CLI `--password=` removed; full file/ZIP/SHA-256/header/footer validation; typed `RESTORE <DbName>` confirmation; Zip-Slip check; exit-code check |
| **Offline Hardening Test Suite** | **`12 / 12 PASS`** | All validation, fail-closed, corruption, checksum, AST, and confirmation checks passed |
| **Git Privacy Verification** | **`PASS`** | Added `*.sql.zip` & `*.sql.sha256` to `.gitignore`; `0` tracked backups, dumps, credentials, or student PII |
| **Live Disposable-DB Round-Trip Test** | **`SKIPPED`** | `studentmodule_app@127.0.0.1` is scoped strictly to `studentmodule_db.*` (no `CREATE DATABASE` grant); refused to escalate to `root` or test on `studentmodule_db` |
| **Overall Execution Readiness** | **`READY`** | **Awaiting explicit user approval** to execute backup + migrations `014` & `015` |

---

## 1. Files Modified

1. [backup_database.ps1](file:///D:/STUDENT_MODULE/scripts/backup_database.ps1) — hardened read-only backup utility.
2. [restore_database.ps1](file:///D:/STUDENT_MODULE/scripts/restore_database.ps1) — hardened validated restore utility.
3. [.gitignore](file:///D:/STUDENT_MODULE/.gitignore) — added `*.sql.zip` and `*.sql.sha256` (in addition to `Students record*.zip`, `Students record*/`, `*.xlsx`, `backend/private_storage/`, `.env`, `database/backups/`).
4. [PRE_MIGRATION_AUDIT_REPORT.md](file:///D:/STUDENT_MODULE/PRE_MIGRATION_AUDIT_REPORT.md) — updated with this hardening report.

---

## 2. Security & Reliability Improvements Implemented

### [backup_database.ps1](file:///D:/STUDENT_MODULE/scripts/backup_database.ps1)
1. **No hardcoded passwords or `root` fallback:** Loads `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME`, and `DB_PASSWORD` from `.env` / environment, or via `-PromptPassword` (`Read-Host -AsSecureString`). Fails closed if missing.
2. **Zero CLI password exposure:** Writes credentials to a temporary `client.cnf` inside a GUID temp directory restricted strictly to the current Windows user via `icacls /inheritance:r`, passes `--defaults-extra-file`, zeroes out plaintext variables immediately, and overwrites the file with zero bytes before deleting in `finally`.
3. **Actual exit-code & stderr validation:** Uses `Start-Process ... -PassThru -Wait -RedirectStandardError`; fails immediately on `$proc.ExitCode -ne 0` or `error` text in stderr and deletes any partial `.sql` file.
4. **SQL integrity check before compression:** Verifies file exists, size > 0, `-- MySQL dump` header, `-- Dump completed on` footer, `CREATE TABLE` count ≥ `-MinExpectedTables`, and computes SHA-256.
5. **`.NET ZipFile` compression + SHA-256 round-trip check before raw delete:** Replaced `Compress-Archive` (which crashed on headless PowerShell 5.1 consoles with `Write-Progress` Access Denied) with `[System.IO.Compression.ZipFile]::Open(..., [System.IO.Compression.ZipArchiveMode]::Create)` + `CreateEntryFromFile` (with `System.IO.Compression` explicitly loaded). Verifies entry name, uncompressed byte length, and exact SHA-256 match against the original `.sql` before removing the raw `.sql` file, and writes a `.sha256` sidecar manifest.
6. **Outside-repo default storage & public-dir guard:** Default `$BackupDir = "D:\DB_Backups\studentmodule_db"`; explicitly refuses any path under `frontend\public\`; warns if overridden inside `D:\STUDENT_MODULE\`.
7. **Safe retention pruning:** Runs ONLY after the new backup passes every integrity check (and can be bypassed with `-SkipPrune`).
8. **Non-destructive read-only dump:** Uses `--single-transaction --quick --no-tablespaces --routines --triggers --events --default-character-set=utf8mb4`.
9. **Supports `-ValidateOnly`:** Verifies config, credentials presence, backup path, and `mysqldump.exe` without touching the database.

### [restore_database.ps1](file:///D:/STUDENT_MODULE/scripts/restore_database.ps1)
1. **No hardcoded passwords or `root` fallback:** Uses identical `.env` / environment / `-PromptPassword` + ACL-restricted temp defaults-extra-file lifecycle.
2. **Pre-restore backup validation:** Rejects missing paths, directories, 0-byte files, unsupported extensions, corrupt ZIP archives, ZIPs without exactly 1 `.sql` entry, Zip-Slip path traversal (`..` / rooted paths), mismatched `-ExpectedSha256` or sidecar `.sha256` manifests, missing `-- MySQL dump` header, missing `-- Dump completed on` footer, and `CREATE TABLE` counts below `-MinExpectedTables`.
3. **Isolated temp extraction:** Extracts ZIPs into a fresh GUID temp directory (replaces fragile `GetTempPath()` latest-file guessing) and removes it in `finally`.
4. **Explicit confirmation gate:** Requires typing `RESTORE <DbName>` verbatim (or passing matching `-ConfirmPhrase`); never overwrites silently.
5. **UTF-8 safe streaming + exit-code check:** Uses `Start-Process` with `-RedirectStandardInput` (binary/UTF-8 safe), `--default-character-set=utf8mb4`, `-RedirectStandardError`, `-PassThru -Wait`; checks `$proc.ExitCode -ne 0` and MySQL `ERROR` output accurately.
6. **Supports `-ValidateOnly`:** Validates backup file/archive/SHA-256/header/footer/table count without prompting or touching MySQL.

---

## 3. Tests Performed & Actual Results

### Offline Hardening Test Suite (`12 / 12 PASS`)
*(Also caught and fixed two real PowerShell 5.1 bugs during testing: `Compress-Archive` headless `Write-Progress` crash, and missing `Add-Type -AssemblyName System.IO.Compression` for `ZipArchiveMode`.)*

| Test | Description | Actual Result |
| --- | --- | --- |
| `T01` | PowerShell AST syntax parse (`backup_database.ps1` + `restore_database.ps1`) | **PASS** (0 errors) |
| `T02` | Static scan for old hardcoded password (`[REDACTED]`), `--password=`, plaintext `$DbPass` | **PASS** |
| `T03` | `backup_database.ps1 -ValidateOnly` with `.env` (no secret leak, default outside repo) | **PASS** |
| `T04` | `backup_database.ps1` fails closed when credentials missing | **PASS** |
| `T05` | `backup_database.ps1` refuses `frontend\public\` destination | **PASS** |
| `T06` | `restore_database.ps1` rejects missing backup file | **PASS** |
| `T07` | `restore_database.ps1` rejects 0-byte empty file | **PASS** |
| `T08` | `restore_database.ps1` rejects corrupt ZIP archive | **PASS** |
| `T09` | `restore_database.ps1` rejects truncated SQL missing `-- Dump completed on` | **PASS** |
| `T10` | `restore_database.ps1` rejects mismatched sidecar `.sha256` manifest | **PASS** |
| `T11` | `restore_database.ps1 -ValidateOnly` accepts valid synthetic `.sql.zip` + `.sha256` | **PASS** |
| `T12` | `restore_database.ps1` rejects wrong `-ConfirmPhrase` (`YES`) before touching MySQL | **PASS** |

### Git Privacy Verification (`PASS`)
- Confirmed `git check-ignore -v` excludes: `dump.sql.zip`, `dump.sql.sha256`, `database/backups/sample.sql`, `backups/sample.sql`, `.env`, `backend/private_storage/.pii_dev_key`, `Students record-20261226T130656Z-1-001.zip`, and `DCN_Student_Records_Complete.xlsx`.
- Confirmed `git ls-files` contains **zero** SQL dumps, `.sql.zip`, `.sql.sha256`, `.env`, encryption keys, workbooks, archives, or student data (only `database/backups/.gitkeep`).

---

## 4. Documented Backup, Verification, Restore & Recovery Procedures

### Backup Procedure (Run Only After Approval)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File D:\STUDENT_MODULE\scripts\backup_database.ps1 -MinExpectedTables 42
```
Creates:
- `D:\DB_Backups\studentmodule_db\studentmodule_db_<timestamp>.sql.zip`
- `D:\DB_Backups\studentmodule_db\studentmodule_db_<timestamp>.sql.zip.sha256`

### Backup Integrity Verification (Read-Only, Any Time)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File D:\STUDENT_MODULE\scripts\restore_database.ps1 `
  -BackupFile "D:\DB_Backups\studentmodule_db\<archive>.sql.zip" -MinExpectedTables 42 -ValidateOnly
```

### Restore Procedure (Disaster Recovery — Requires Typed Confirmation)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File D:\STUDENT_MODULE\scripts\restore_database.ps1 `
  -BackupFile "D:\DB_Backups\studentmodule_db\<archive>.sql.zip" -MinExpectedTables 42
# Prompts: To proceed, type 'RESTORE studentmodule_db' exactly (anything else aborts)
```

### Recovery Following a Migration Failure (`014` or `015`)
1. **Stop immediately** — do not run `015` if `014` failed; do not import student records.
2. Record the exact MySQL error message, line number, and statement.
3. Because MySQL DDL (`CREATE TABLE`, `ALTER TABLE`) causes **implicit commits**, inspect created state read-only (`SHOW TABLES LIKE 'dcn_%';`, `SHOW COLUMNS FROM dcn_students;`).
4. Recover either by:
   - **Targeted cleanup:** Drop partially created `dcn_*` tables in reverse FK order (see rollback block in `014`/`015`) — leaves all 42 legacy tables untouched.
   - **Full recovery:** Run `restore_database.ps1` with the verified pre-migration `.sql.zip` archive.
5. Note: `014` uses `CREATE TABLE IF NOT EXISTS` / `ON DUPLICATE KEY UPDATE`; `015`'s `ALTER TABLE ... ADD COLUMN` is **not** idempotent and must not be blindly re-run after partial execution.

### Credential Handling, Retention & Encryption-Key Backup
- **Database credentials:** Stored only in `.env` (git-ignored) or entered via `-PromptPassword` (`SecureString`). Never committed, never passed via CLI `--password=`, never printed in logs.
- **Backup retention:** Default 30 days on local disk (`-RetentionDays 30`; pass `-SkipPrune` to retain all pre-migration milestones permanently). Maintain at least one offline/external copy outside the server disk.
- **Encryption-key backup (`DCN_PII_ENCRYPTION_KEY`):** **Database backups contain AES-256-GCM ciphertexts only — restoring SQL without the matching encryption key makes Aadhaar & banking fields permanently unrecoverable!** Store a separate encrypted offline escrow copy of `DCN_PII_ENCRYPTION_KEY` (and for production, generate a fresh production key distinct from `backend/private_storage/.pii_dev_key`).

---

## 5. Remaining Limitations & Honesty Notes

- **Live disposable-DB backup/restore was not executed:** `studentmodule_app@127.0.0.1` has privileges solely on `studentmodule_db.*` (no `CREATE DATABASE`), so we did not escalate to `root` or touch `studentmodule_db`. The first live execution of `backup_database.ps1` will occur immediately upon your approval, followed by `restore_database.ps1 -ValidateOnly` verification before running `014` and `015`.
- **Authenticated DB-backed API tests:** Pending execution of migrations `014` & `015`.
- **Post-import tasks (separate stage):** Wire DB lookups for `servePrivateStudentPhoto` / `revealSensitiveStudentField` and `INSERT INTO dcn_sensitive_access_logs`, verify `24DC26` paper forms, and review the `41` `Review Needed` records.

**Status:** Waiting for your explicit approval before executing the first hardened backup and migrations `014_dcn_department_system.sql` & `015_dcn_excel_columns.sql`.
