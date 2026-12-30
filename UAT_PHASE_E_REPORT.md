# Phase E — Real-World User Acceptance Testing (UAT) Report

**System:** DCN Department Management System — PSG Polytechnic College, Coimbatore  
**Directory:** `D:\STUDENT_MODULE`  
**Date:** 2026-12-27  
**Mode:** Strictly Read-Only UAT (`0` database `INSERT`, `UPDATE`, or `DELETE` executed — Rule #13 strictly honored)  
**Privacy:** Zero plaintext PII, Aadhaar numbers, bank details, passwords, JWT secrets, or encryption keys included.

---

## A. Executive Summary

- **Acceptance Decision:** **`CONDITIONALLY ACCEPTED` (DO NOT deploy to live departmental users until the 5 HIGH frontend/API wiring defects are fixed and authenticated 5-role browser UAT completes).**
- **Why Conditionally Accepted (and NOT Rejected):**
  - Core **backend security, encryption, RBAC, database integrity, and the 52 genuine imported student records** are rock-solid (`8/8` live unauthenticated/security probes `PASS`, `28/28` AES-256-GCM ciphertexts valid, `150/150` private photos verified on disk, `0` leaked secrets/ciphertexts, `72` tables intact).
- **Why Not Yet Fully Accepted:**
  - Deep read-only code & workflow auditing uncovered **5 HIGH**, **3 MEDIUM**, and **2 LOW** real-world UI/UX & live-data wiring defects — most visibly **broken photo thumbnails in the Student Database (`401` on raw `<img>`)**, **blank student names on Admission Management and Tutor Management**, **live CSV/OCR saves routed to demo store**, and **missing Add User / Sensitive Access Logs UI in Settings**.

---

## B. Pre-UAT Readiness Check

| Check | Result | Evidence |
|---|---|---|
| Backend starts & `/api/v1/health` responds | **PASS** | HTTP `200`, `status: UP` |
| Frontend dev server (`localhost:5173`) reachable | **PASS** | HTTP `200` with SPA `<div id="root">` |
| MySQL `studentmodule_db` table count | **PASS** | `72` tables (`42` untouched legacy + `30` `dcn_*`) |
| Three DCN class groups exist | **PASS** | `DCN-1A` (`id=10`), `DCN-2A` (`id=11`), `DCN-3A` (`id=12`) |
| Three DCN laboratories exist | **PASS** | `wireless-network` (`id=5`), `computer-networking` (`id=6`), `iot` (`id=7`) |
| 52 genuine Year 3 student records preserved | **PASS** | `52` active, `0` demo, `0` deleted, `0` duplicate `register_number` |
| Private photo storage (not in `frontend/public`) | **PASS** | `150` files in `backend/private_storage/student_photos`; `frontend/public/student_photos` does **not** exist |
| Sensitive encryption at rest (`AES-256-GCM`) | **PASS** | `28/28` ciphertexts decrypt cleanly; `0` failures; `0` plaintext |
| `.env` separation & secrets | **PASS** | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `DCN_PII_ENCRYPTION_KEY` set; `VITE_ENABLE_DEMO_MODE=false`; `ENABLE_LEGACY_ERP_ROUTES=false`; `BOOTSTRAP_SETUP_KEY` unset |
| Post-import backup exists | **PASS / PARTIAL** | `D:\DB_Backups\studentmodule_db\studentmodule_db_20261227_005847.sql.zip` (`71,414` bytes) + `.sha256` (`108` bytes) confirmed present; **SHA-256 re-read blocked by workspace sandbox ACL** (verify outside sandbox with `-BackupFile`) |
| Git status privacy | **PASS** | Zero `.xlsx`, `.env`, `.pii_dev_key`, `private_storage/`, photos, or SQL dumps tracked |

---

## C. Role-Based User Acceptance Testing

> **Note on Rule #13:** Live authenticated tests requiring creation of temporary `HOD` / `TUTOR` / `FACULTY` / `STUDENT` / test-student rows were **NOT** executed in this read-only run and are honestly recorded as `BLOCKED` (awaiting approval for temporary isolated test accounts). Static route/middleware inspection and prior verified suites are cited separately.

| Role | Test Area | Status | Notes / Evidence |
|---|---|---|---|
| **ADMIN** | Unauth protection, backend RBAC, DB counts | **PASS** | `24/24` protected GETs return `401`; `SUPER_ADMIN` (`admin@institution.edu`) active & mapped to `ADMIN` |
| **ADMIN** | Student DB thumbnails, CSV/OCR live save, Settings Add User | **FAIL** | See `UAT-DEF-01`, `UAT-DEF-04`, `UAT-DEF-05` |
| **ADMIN** | Live browser click-through with test record Recycle Bin | **BLOCKED** | Requires approval to create/delete an isolated test student (Rule #13) |
| **HOD** | Ward meeting/reveal/oversight enforcement (code + prior C.6/B4.1) | **PASS** (prior verified) | Live `C6-02..C6-07` verified earlier (`8/8 PASS`) |
| **HOD** | Fresh live session login in Phase E | **BLOCKED** | `0` permanent `HOD` accounts exist in `users`; creating a temp account requires approval (Rule #13) |
| **TUTOR** | Backend class isolation (`dcnAuth.js` + prior B4.1/T01) | **PASS** (code + prior verified) | `resolveTrustedDcnContext` + `buildStudentScopeWhere` enforce assigned class IDs strictly |
| **TUTOR** | Tutor Management UI live hydration & blank names | **FAIL** | See `UAT-DEF-03` (`state.*` leaks + `s.fullName` blank + missing `GET /dcn/tutor-assignments`) |
| **TUTOR** | Fresh live Tutor cross-class isolation probe | **BLOCKED** | `dcn_faculty=0`, `dcn_tutor_assignments=0`, `0` `TUTOR` users; requires temp test records |
| **FACULTY** | Denied sensitive reveal / photos / Admin writes (prior C.6/T03) | **PASS** (prior verified) | Live `C6-05`, `C6-06`, `C6-08` returned redacted PII & `403` |
| **FACULTY** | Fresh live Faculty login in Phase E | **BLOCKED** | Legacy `5` `FACULTY` users are not linked to `dcn_faculty`; requires temp test link |
| **STUDENT** | Self-only scoping & hidden modules (code + prior T02) | **PASS** (code + prior verified) | `dcnAuth.js` + `routes/index.jsx` block `/admissions`, `/tutors`, `/progression`, `/events`, `/industry`, `/projects`, `/recycle-bin`, `/settings` |
| **STUDENT** | Fresh live Student cross-profile URL probe | **BLOCKED** | `0` genuine students linked to `users`; requires temp test account |

---

## D. Module Testing (All 15 Modules)

| # | Module | Status | Key Finding |
|---|---|---|---|
| 1 | Dashboard | **PASS** | Uses real MySQL `getDashboardSummary()` counts (`52` Yr 3, `0` Yr 1/2, `3` labs). |
| 2 | Student Database | **FAIL** | `UAT-DEF-01` (broken raw `<img>` thumbnails → `401`), `UAT-DEF-04` (live CSV/OCR write to demo store), `UAT-DEF-07` (demo Tutor/Batch count/banner). |
| 3 | Student Profile (62-col & Print) | **FAIL** | `UAT-DEF-06`: demo `classGroup`/`activeTutor` lookup, `fieldVerifications` not returned/reloaded from DB, live Ward Meetings empty. (`@media print` CSS verified **PASS** in `index.css:59-120`.) |
| 4 | Admission Management | **FAIL** | `UAT-DEF-02`: `s.fullName` renders blank for live DB rows (`studentName`), reads `previousEducation` instead of `sslc`/`hsc`, unconditional `<DemoBanner>`. |
| 5 | Tutor Management | **FAIL** | `UAT-DEF-03`: multiple `state.*` demo reads in live mode, blank `s.fullName`, missing `GET /dcn/tutor-assignments`, unconditional `<DemoBanner>`. |
| 6 | Lab Management (3 Labs) | **PASS** | Hydrates nested `hardware`/`software`, supports DELETE, published lab timetable, zero fake equipment data. |
| 7 | Timetable Management | **PASS** | Hydrates `slots`, non-teaching staff live CRUD, all 5 views + Free-Hour Finder live. (Pending official CSV upload.) |
| 8 | Faculty Management | **PASS** | Dual-mode clean, full CRUD for `ADMIN`, limited public view for `STUDENT`. (Currently `0` rows awaiting real faculty.) |
| 9 | Placement & Higher Studies | **PASS** | Full CRUD (`ADMIN` write only), clean live loading/error states. |
| 10 | Association Activities & Events | **PASS** | Full CRUD (`ADMIN` write only). |
| 11 | Industry Interaction & I.V. | **PASS** | Full CRUD, configurable MOE label, IV participant roster checklist. |
| 12 | Project Management | **PASS** | Full CRUD, nested members/deliverables, automatic progress recalculation. |
| 13 | Settings & User Management | **FAIL** | `UAT-DEF-05`: `moeLabel` unsynced, missing Add User UI, `SUPER_ADMIN` hidden from `listDcnUsers`, missing Sensitive Access Logs tab. |
| 14 | Recycle Bin | **PASS** (minor defect) | Live list/restore/purge wired; `UAT-DEF-08`: `canPurge` button reads demo policy setting (backend enforces correctly). |
| 15 | Audit Logs | **PASS** | Read-only immutable history wired in Settings & Dashboard; zero plaintext PII logged. |

---

## E. Real Student Data Validation (52 Genuine Records — Read-Only)

| Validation Item | Result | Evidence |
|---|---|---|
| Total active students | **PASS** | **`52`** (`41` Regular, `11` Lateral Entry, `0` demo, `0` deleted) |
| Duplicate `register_number` / missing name / missing roll | **PASS** | **`0` / `0` / `0`** |
| Verification status preserved | **PASS** | **`11` `VERIFIED`** • **`41` `REVIEW_NEEDED`** (untouched) |
| `original_values_json` preserved | **PASS** | **`52 / 52`** |
| Education blocks present | **PASS** | `SSLC`: `51` • `ITI`: `0` • `HSC`: `11` |
| Known `24DC26` ambiguity preserved | **PASS** | `2` records share base token `24DC26` (`id=26` flagged with verify note; `id=27` clean base token) — **not auto-modified** |
| Photos on disk / audit table | **PASS** | `150` files verified on disk (`0` missing files), `6` genuinely absent workbook slots tracked in `dcn_import_photo_audit` (`excel_row 30` mother, `35` father, `46` father, `50` student/father/mother) |
| AES-256-GCM encryption | **PASS** | `28 / 28` decrypt OK, `0` failures, `0` plaintext sensitive values |
| `dcn_student_history` | **PASS** | `52` `OCR_IMPORT` rows |

---

## F. Security & Privacy Acceptance Testing (Read-Only Live Probes)

| ID | Scenario | Status | Result |
|---|---|---|---|
| `SEC-01` | All `24` DCN GET endpoints reject unauthenticated requests | **PASS** | `24/24` returned `401` |
| `SEC-02` | Legacy ERP routes disabled by default | **PASS** | `5/5` returned `403 LEGACY_ROUTE_DISABLED` |
| `SEC-03` | Disallowed CORS origin rejected | **PASS** | Returned `403` |
| `SEC-04` | Demo token & forged/non-existent-user JWT rejected | **PASS** | Both returned `401` |
| `SEC-05` | Path traversal on photo route (`..%2F..%2F.env`) | **PASS** | Rejected (`401`) |
| `SEC-06` | Error responses leak zero stack traces or secrets | **PASS** | Verified clean |
| `SEC-07` | Frontend SPA serves HTML | **PASS** | HTTP `200`, `<div id="root">` present |
| `SEC-08` | Bootstrap setup disabled when `BOOTSTRAP_SETUP_KEY` unset | **PASS** | Returned `403` |

---

## G. UI/UX & Print Assessment

- **Strengths:** Clean institutional palette, restrained navy/white/slate styling, logical sidebar groups, code-split lazy loading (`364.99 kB` main chunk, zero warnings), complete `@media print` A4 CSS rules (`@page A4 portrait`, `10mm` margin, hidden chrome, separate `.a4-print-sheet` and `.a4-print-detailed` modes, Section 2 hidden in summary print).
- **Usability Issues Found:**
  1. Unconditional `<DemoBanner>` appears on `DcnAdmissionPage`, `DcnTutorManagementPage`, and `DcnStudentDatabasePage` even in real production/MySQL sessions, which confuses departmental users.
  2. Raw `<img src>` broken thumbnails on `DcnStudentDatabasePage` degrade visual trust immediately.
  3. Blank student names on `DcnAdmissionPage` and `DcnTutorManagementPage` break real-world usability.
  4. `DcnSettingsPage` lacks a User Creation form and a Sensitive Access Log viewer tab despite backend endpoints existing.

---

## H. Defect Register & Proposed Fixes

| ID | Severity | Files Affected | Defect | Proposed Fix |
|---|---|---|---|---|
| **UAT-DEF-01** | **HIGH** | [DcnStudentDatabasePage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnStudentDatabasePage.jsx#L318-L326) | Raw `<img src={apiUrl}>` lacks Bearer header → `401` broken thumbnails for all 51 students | Replace with `<PrivateStudentPhoto>` authenticated Blob loader |
| **UAT-DEF-02** | **HIGH** | [DcnAdmissionPage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnAdmissionPage.jsx#L141-L200) | Reads `s.fullName`/`previousEducation`/`admissionNumber` instead of live API `studentName`/`rollNo`/`sslc`/`hsc`; unconditional `<DemoBanner>` | Map live API fields cleanly, fetch `/dcn/admissions`, gate `<DemoBanner>` |
| **UAT-DEF-03** | **HIGH** | [DcnTutorManagementPage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnTutorManagementPage.jsx), [dcnRoutes.js](file:///D:/STUDENT_MODULE/backend/src/routes/dcnRoutes.js), [dcnController.js](file:///D:/STUDENT_MODULE/backend/src/controllers/dcnController.js), [dcnApi.js](file:///D:/STUDENT_MODULE/frontend/src/services/dcnApi.js) | Live mode reads demo `state.*` & `s.fullName` (blank names); missing `GET /dcn/tutor-assignments`; unconditional `<DemoBanner>` | Add `GET /dcn/tutor-assignments` endpoint; hydrate every view/select from `liveData`; gate `<DemoBanner>` |
| **UAT-DEF-04** | **HIGH** | [DcnStudentDatabasePage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnStudentDatabasePage.jsx#L156-L310) | `handleImportCsv` & `handleOcrStudentAdded` call demo `upsertStudent()`; `openEditModal` reads `state.students` | Wire live CSV/OCR saves to `dcnApi.createStudent()` + `fetchLive()`; fetch `dcnApi.getStudentById()` before opening Edit modal |
| **UAT-DEF-05** | **HIGH** | [DcnSettingsPage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnSettingsPage.jsx), [dcnService.js](file:///D:/STUDENT_MODULE/backend/src/services/dcnService.js#L522-L530) | `moeLabel` unsynced; no Add User modal; `SUPER_ADMIN` hidden from `listDcnUsers`; no Sensitive Access Logs tab | Sync `moeLabel` on load; add Create User modal (`POST /dcn/users`); include `SUPER_ADMIN` (protected badge); add Sensitive Access Logs tab |
| **UAT-DEF-06** | **MEDIUM** | [DcnStudentProfilePage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnStudentProfilePage.jsx), [dcnController.js](file:///D:/STUDENT_MODULE/backend/src/controllers/dcnController.js) | Profile uses demo `classGroup`/`activeTutor`; `fieldVerifications` not returned/reloaded; live Ward Meetings hardcoded `[]` | Return `classCode`, `tutorName`, `tutorPhone`, `originalValues`, and `fieldVerifications` from `getDcnStudentById`; reload after verify; fetch live Ward Meetings for `HOD`/assigned `TUTOR` |
| **UAT-DEF-07** | **MEDIUM** | [DcnStudentDatabasePage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnStudentDatabasePage.jsx#L364-L478) | Assigned Tutor column & Import Batches StatCard read demo `state`; unconditional `<DemoBanner>` | Wire live tutor/batch data; gate `<DemoBanner>` behind `isDemoSession` |
| **UAT-DEF-08** | **MEDIUM** | [DcnRecycleBinPage.jsx](file:///D:/STUDENT_MODULE/frontend/src/features/dcn/DcnRecycleBinPage.jsx#L69-L72) | `canPurge` UI reads demo `state.settings.permanentDeletePolicy` | Read live setting from `dcnApi.listSettings()` |
| **UAT-DEF-09** | **LOW** | [DCN_SYSTEM_DOCUMENTATION.md](file:///D:/STUDENT_MODULE/DCN_SYSTEM_DOCUMENTATION.md#L113) | Uses `-BackupZip` instead of actual `-BackupFile` parameter | Fix parameter name in docs |
| **UAT-DEF-10** | **LOW** | Operational Data | `dcn_faculty=0`, `dcn_tutor_assignments=0`, lab details `NULL`, `24DC26` ambiguity (`2` rows), `41` `REVIEW_NEEDED`, `6` missing photos, `DCN-1A/2A` empty | Pending verified departmental data (never invent) |

---

## I. Deployment Readiness & Approval Needed

**Not ready for live departmental cutover yet** until `UAT-DEF-01` through `UAT-DEF-08` are fixed and re-tested across all 5 roles with isolated temporary test accounts.

### Proposed Next Step (Awaiting Your Explicit Approval)
1. **Approve fixing `UAT-DEF-01` through `UAT-DEF-09`** across the listed backend/frontend/doc files (zero DB migrations, zero changes to the 52 genuine student records!).
2. **Approve running one isolated live authenticated 5-role UAT regression suite** using temporary `UAT_E_*` accounts (cleaned up completely in `finally` — never touching the 52 genuine students!) to close the `BLOCKED` role tests in Section C.
3. **Verify post-import backup checksum outside sandbox:**
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File D:\STUDENT_MODULE\scripts\restore_database.ps1 -BackupFile D:\DB_Backups\studentmodule_db\studentmodule_db_20261227_005847.sql.zip -MinExpectedTables 72 -ValidateOnly
   ```
