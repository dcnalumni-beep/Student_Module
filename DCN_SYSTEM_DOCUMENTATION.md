# DCN Department Management System — Final Architecture & Operations Documentation

**Institution:** PSG Polytechnic College, Coimbatore  
**Department:** Computer Networking (DCN) — Years 1, 2 & 3  
**Project Root:** `D:\STUDENT_MODULE`  
**Status:** Phase B5, Phase C (52 Genuine Year 3 Records), and Phase D Core Validation Complete

> **Security Notice:** This document intentionally contains **zero** passwords, JWT secrets, encryption keys, database credentials, or genuine student personal information.

---

## 1. System Architecture Overview

```
React 18 + Vite (frontend/, route-level React.lazy code splitting)
  │  • In-memory Bearer access token (15m TTL, never in localStorage)
  │  • httpOnly refresh_token cookie (7d TTL, rotated & revoked server-side)
  │  • Shared Axios client (`frontend/src/services/dcnApi.js`) + Blob photo loader
  ▼
Express.js API Server (backend/server.js, /api/v1/dcn/*)
  │  • Helmet, strict CORS (wildcard stripped), Zod validation, rate limiters
  │  • `requireAuth` -> trusted DB role/class/student scope (never trusts headers)
  │  • `requireDcnRoles` + row-level & field-level redaction (`dcnAuth.js`)
  │  • AES-256-GCM at-rest PII encryption (`dcnEncryption.js`)
  │  • Private photo streaming strictly from `backend/private_storage/student_photos/`
  ▼
MySQL (`studentmodule_db` — 72 total tables: 42 legacy + 30 `dcn_*`)
```

- **Legacy ERP Isolation:** Out-of-scope institution-wide ERP routes remain unmounted in the frontend and return `403 LEGACY_ROUTE_DISABLED` on the backend unless `ENABLE_LEGACY_ERP_ROUTES=true`.
- **Demo Mode:** Disabled by default (`VITE_ENABLE_DEMO_MODE=false`). Demo credentials/tokens cannot access protected backend APIs (`401`).

---

## 2. Database Structure Overview (`studentmodule_db`)

- **Total Tables:** `72` (`42` untouched legacy tables + `30` DCN tables from additive migrations `014_dcn_department_system.sql` and `015_dcn_excel_columns.sql`).
- **Core Foundation & Student Tables:**
  - `dcn_class_groups` (`3` rows: `DCN-1A`, `DCN-2A`, `DCN-3A`; `CHECK year_of_study IN (1,2,3)`)
  - `dcn_labs` (`3` rows: `wireless-network`, `computer-networking`, `iot`) + `dcn_lab_hardware`, `dcn_lab_software`
  - `dcn_faculty`, `dcn_non_teaching_staff`, `dcn_tutor_assignments`
  - `dcn_students` (`52` genuine Year 3 rows in `DCN-3A`; 78 columns matching the 62-column Excel contract + encryption/verification/audit metadata)
  - `dcn_admissions`, `dcn_student_documents`, `dcn_student_history` (`52` `OCR_IMPORT` rows), `dcn_student_field_verifications`
  - `dcn_import_batches` (`1` committed batch: `IMP-DCN3-20261226-161020`), `dcn_import_photo_audit` (`156` slots: `150` `MAPPED`, `6` `MISSING`, `0` `AMBIGUOUS`)
- **Operational & Governance Tables:**
  - `dcn_class_committees`, `dcn_ward_meetings` (strictly `HOD` + assigned `TUTOR` only)
  - `dcn_timetable_versions`, `dcn_timetable_slots`
  - `dcn_placements`, `dcn_higher_studies` (`ADMIN` write only)
  - `dcn_events`, `dcn_technical_items`, `dcn_industrial_visits`, `dcn_iv_participants`
  - `dcn_projects`, `dcn_project_members`, `dcn_project_submissions`
  - `dcn_settings`, `dcn_audit_logs`, `dcn_sensitive_access_logs`

---

## 3. Module-Wise Functionality Report

| # | Module | Frontend Page | Backend Backing | Status |
|---|---|---|---|---|
| 1 | Dashboard | `DcnDashboardPage.jsx` | `GET /dcn/dashboard-summary` (real counts, Tutor-scoped) | Complete |
| 2 | Student Database | `DcnStudentDatabasePage.jsx` | `/dcn/students` CRUD, search/filter, safe CSV export, import preview modal | Complete |
| 3 | Student Profile (62-col + Print) | `DcnStudentProfilePage.jsx` | `/dcn/students/:id`, private Blob photos, field verification, audited reveal, A4/Detailed print | Complete |
| 4 | Admission Management | `DcnAdmissionPage.jsx` | `GET /dcn/admissions` (Tutor-scoped) | Complete |
| 5 | Tutor Management | `DcnTutorManagementPage.jsx` | `/dcn/tutor-assignments`, `/dcn/class-committees`, `/dcn/ward-meetings` | Complete |
| 6 | Lab Management (3 Labs) | `DcnLabManagementPage.jsx` | `/dcn/labs` (nested HW/SW + DELETE), published read-only lab timetable | Complete |
| 7 | Timetable Management | `DcnTimetablePage.jsx` | `/dcn/timetables/*` (hydrated slots, CSV upload, draft/publish, Free-Hour Finder), `/dcn/non-teaching-staff` | Complete |
| 8 | Faculty Management | `DcnFacultyManagementPage.jsx` | `/dcn/faculty` CRUD (limited public view for `STUDENT`) | Complete |
| 9 | Placement & Higher Studies | `DcnProgressionPage.jsx` | `/dcn/placements` & `/dcn/higher-studies` full CRUD (`ADMIN` write only) | Complete |
| 10 | Association Activities & Events | `DcnEventsPage.jsx` | `/dcn/events` full CRUD (`ADMIN` write only) | Complete |
| 11 | Industry Interaction & I.V. | `DcnIndustryInteractionPage.jsx` | `/dcn/technical-items` (configurable MOE) CRUD, `/dcn/industrial-visits` CRUD + participant roster | Complete |
| 12 | Project Management | `DcnProjectManagementPage.jsx` | `/dcn/projects` full CRUD, members, submissions (`POST`/`PATCH` auto progress recalc) | Complete |
| 13 | Recycle Bin | `DcnRecycleBinPage.jsx` | `/dcn/recycle-bin` list, restore, admin purge | Complete |
| 14 | Settings, Users & Audit Logs | `DcnSettingsPage.jsx` | `/dcn/settings`, `/dcn/users`, `/dcn/audit-logs`, `/dcn/sensitive-access-logs` | Complete |

---

## 4. Five-Role Permission Matrix (Enforced Server-Side)

| Resource / Action | ADMIN | HOD | TUTOR | FACULTY | STUDENT |
|---|---|---|---|---|---|
| Dashboard Summary | Dept-wide | Dept-wide | Assigned class only | Dept counts | Personal view |
| Students Read | All | All | Assigned class only | Basic (no PII) | Own record only |
| Students Create/Edit/Soft-Delete | All | Read/Restore | Assigned class only | Denied (`403`) | Denied (`403`) |
| Student Permanent Purge | Allowed | Policy-gated | Denied (`403`) | Denied (`403`) | Denied (`403`) |
| Reveal Aadhaar/Bank/IFSC/PII | Audited (`200`)* | Audited (`200`) | Assigned class, audited | Denied (`403`) | Own record, audited |
| Private Student/Parent Photos | Allowed (parent audited) | Allowed (parent audited) | Assigned class | Denied (`403`) | Own photos |
| Ward Meetings (Confidential) | **Denied (`403`)** | Allowed | Assigned class only | **Denied (`403`)** | **Denied (`403`)** |
| Class Committee Records | All | All | Assigned class | Denied (`403`) | Denied (`403`) |
| Faculty Directory | Full CRUD | Read | Read | Read | Limited public view |
| Labs & HW/SW Inventory | Full CRUD | Read | In-Charge own lab | In-Charge own lab | Read |
| Timetables / Free-Hour Finder | Full + Publish | Read + Validate | Read + Free-Hours | Read + Free-Hours | Denied versions (`403`) |
| Placements & Higher Studies | Full CRUD | Read | Assigned students read | Read | **Denied (`403`)** |
| Events & Technical Items / MOE | Full CRUD | Read | Read | Read | **Denied (`403`)** |
| Industrial Visits & Roster | Full CRUD | Read | In-Charge own visit | In-Charge own visit | **Denied (`403`)** |
| Projects & Submissions | Full CRUD | Read | Assigned class CRUD | Guided projects read | **Denied (`403`)** |
| User Accounts & Settings Patch | Full CRUD | Settings Read | Denied (`403`) | Denied (`403`) | Denied (`403`) |
| Audit & Sensitive Access Logs | Read | Read | Denied (`403`) | Denied (`403`) | Denied (`403`) |

*\*ADMIN access to Community/Income is additionally gated by the `adminCanViewCommunityIncome` policy flag in `dcn_settings` (default `false`).*

---

## 5. Key API Endpoints (`/api/v1`)

- **Auth:** `POST /auth/login`, `POST /auth/refresh-token`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password`, `POST /auth/bootstrap-setup` (disabled unless `BOOTSTRAP_SETUP_KEY` set)
- **Foundation & Admin:** `GET /dcn/status`, `GET /dcn/dashboard-summary`, `GET|POST /dcn/class-groups`, `GET|PATCH /dcn/settings`, `GET|POST /dcn/users`, `PATCH /dcn/users/:userId`, `GET /dcn/audit-logs`, `GET /dcn/sensitive-access-logs`
- **Students & Privacy:** `GET|POST /dcn/students`, `GET|PUT|DELETE /dcn/students/:id`, `GET /dcn/students/export`, `GET /dcn/students/:id/photos/:photoRole`, `POST /dcn/students/:id/reveal-sensitive`, `POST /dcn/students/:id/verify-field`, `GET /dcn/recycle-bin`, `POST /dcn/recycle-bin/:id/restore`, `DELETE /dcn/recycle-bin/:id`, `GET /dcn/import-preview`, `POST /dcn/import-commit`
- **Faculty, Admissions & Tutors:** `GET|POST /dcn/faculty`, `PUT|DELETE /dcn/faculty/:id`, `GET /dcn/admissions`, `POST /dcn/tutor-assignments`, `GET|POST /dcn/class-committees`, `GET|POST /dcn/ward-meetings`
- **Labs & Timetables:** `GET /dcn/labs`, `PATCH /dcn/labs/:labId`, `POST /dcn/labs/:labId/hardware`, `DELETE /dcn/labs/:labId/hardware/:hwId`, `POST /dcn/labs/:labId/software`, `DELETE /dcn/labs/:labId/software/:swId`, `GET|POST /dcn/timetables/versions`, `POST /dcn/timetables/versions/:versionId/publish`, `POST /dcn/timetables/validate`, `POST /dcn/timetables/generate`, `POST /dcn/timetables/free-hours`, `GET|POST /dcn/non-teaching-staff`
- **Progression, Events, Industry & Projects:** `GET|POST /dcn/placements`, `PUT|DELETE /dcn/placements/:id`, `GET|POST /dcn/higher-studies`, `PUT|DELETE /dcn/higher-studies/:id`, `GET|POST /dcn/events`, `PUT|DELETE /dcn/events/:id`, `GET|POST /dcn/technical-items`, `PUT|DELETE /dcn/technical-items/:id`, `GET|POST /dcn/industrial-visits`, `PUT|DELETE /dcn/industrial-visits/:visitId`, `GET|PUT /dcn/industrial-visits/:visitId/participants`, `GET|POST /dcn/projects`, `PUT|DELETE /dcn/projects/:projectId`, `POST /dcn/projects/:projectId/submissions`, `PATCH /dcn/projects/:projectId/submissions/:subId`

---

## 6. Installation & Local Startup

1. Install dependencies: `npm --prefix backend install` and `npm --prefix frontend install`.
2. Configure `.env` from `.env.example` (see Section 7).
3. Start backend: `node backend/server.js` (default port `3000`).
4. Start frontend dev server: `npm --prefix frontend run dev` (proxies `/api` to `http://127.0.0.1:3000`), or build production bundle with `npm --prefix frontend run build`.

---

## 7. Secure Environment Configuration

Required variables in `.env` (never commit `.env` or keys to Git):
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (`studentmodule_db`)
- `JWT_ACCESS_SECRET` (≥32 bytes CSPRNG), `JWT_REFRESH_SECRET` (≥32 bytes CSPRNG)
- `DCN_PII_ENCRYPTION_KEY` (64 hex chars / 32 bytes AES-256-GCM — **DO NOT ROTATE** while encrypted rows depend on it; keep an offline encrypted backup!)
- `CORS_ORIGINS` (explicit allowed origins; `*` stripped when credentials enabled)
- `ENABLE_LEGACY_ERP_ROUTES=false` (default)
- `VITE_ENABLE_DEMO_MODE=false` (default)
- `BOOTSTRAP_SETUP_KEY` (leave unset in steady state so `/auth/bootstrap-setup` remains disabled)

---

## 8. Backup & Recovery Procedure

- **Backup:**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File D:\STUDENT_MODULE\scripts\backup_database.ps1 -DbUser root -PromptPassword -MinExpectedTables 72 -SkipPrune
  ```
  Produces timestamped `.sql.zip` + `.sha256` sidecar outside the repository (`D:\DB_Backups\studentmodule_db\`).
- **Validate without restoring:**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File D:\STUDENT_MODULE\scripts\restore_database.ps1 -BackupFile <path-to-zip> -MinExpectedTables 72 -ValidateOnly
  ```
- **Restore:** Requires interactive typed `RESTORE studentmodule_db` confirmation and secure password prompt (never overwrites automatically).
- **Existing pre-migration backup:** `D:\DB_Backups\studentmodule_db\studentmodule_db_20261226_232414.sql.zip` (verified `42` original tables, SHA-256 match). **Recommend taking a new post-Phase-C backup now that the 52 genuine records are committed.**

---

## 9. Known Limitations & Pending Manual Actions

1. **Two Paper Records Sharing Base Roll Number `24DC26`:** Two Third Year records (`sNo=19` / `IMG_4172.JPG` and `sNo=20` / `IMG_4162.JPG`, names omitted from docs for privacy) require official confirmation via the Student Profile verification workflow.
2. **41 `REVIEW_NEEDED` Student Records:** Preserved verbatim from the workbook with `original_values_json` intact; review and confirm via authorized `HOD`/`ADMIN`/`TUTOR` accounts.
3. **6 Missing Embedded Photos:** `1` student, `3` father, and `2` mother photos were absent in the source workbook and are tracked in `dcn_import_photo_audit`.
4. **Empty Faculty & Tutor Tables:** `dcn_faculty` and `dcn_tutor_assignments` remain intentionally empty (`0` rows) until verified faculty identities and tutor-to-class mappings are provided.
5. **First & Second Year Empty:** `DCN-1A` and `DCN-2A` remain empty (`0` students) until genuine records are supplied.
6. **Lab Details Pending:** Locations, hardware/software inventories, and lab in-charge faculty IDs for the 3 labs are `NULL` pending verified departmental data.
7. **Post-Import Database Backup:** Take a fresh encrypted backup of `studentmodule_db` (72 tables including the 52 genuine student rows) and back up `DCN_PII_ENCRYPTION_KEY` offline in a separate secure location.
