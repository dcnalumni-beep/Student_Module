# TECHNICAL ARCHITECTURE
## DCN Department Management System — PSG Polytechnic College, Coimbatore

---

## 1. Layered Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React 18 + Vite + Tailwind)                │
│  Protected Routes (5 Roles) → Role Dashboards → DCN Module Pages        │
│  Centralized Data Access Layer (dcnStore.js + dcnApi.js)                │
│    • Uses live Express API (/api/v1/dcn/* & /api/v1/students/*)         │
│    • Transparently falls back to clearly labelled DEMO DATA store       │
│      (localStorage) when backend API / MySQL is offline                 │
│  Dedicated A4 @media print stylesheet (index.css)                       │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTPS / JSON + JWT Bearer / Cookie
┌───────────────────────────────▼─────────────────────────────────────────┐
│                 BACKEND (Node.js + Express 4 + Zod)                     │
│  Helmet • CORS • Rate Limit • Request-ID • Morgan/Winston Audit Log     │
│  requireAuth → requireDcnRole → Ownership / Class / Assignment Guards   │
│  Routes (/api/v1/dcn/*) → Controllers → Services → Repositories         │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ MySQL2 Connection Pool (Additive Schema)
┌───────────────────────────────▼─────────────────────────────────────────┐
│                    MYSQL DATABASE (001–013 Preserved)                   │
│  Additive Migration: 014_dcn_department_system.sql (NOT executed yet)   │
│  Central Identity: dcn_students ← referenced by Admissions, Placements, │
│    Higher Studies, Ward Meetings, Industrial Visits, Project Teams      │
│  Confidential Separation: dcn_ward_meetings kept separate from          │
│    dcn_class_committees and redacted for ADMIN role                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Five-Role Enforcement Matrix

| Role | Backend Guard | Primary Scope |
| --- | --- | --- |
| `ADMIN` | `requireDcnRole('ADMIN')` | Full departmental CRUD (Students, Faculty, Admissions, Placement, Higher Studies, Technical Courses/MOE/Journals, Events, Timetables, Labs backup, System Config, Audit Logs). **Confidential Ward Meeting notes redacted.** |
| `HOD` | `requireDcnRole('HOD')` | Department-wide oversight across Years 1–3, faculty, tutors, labs, timetables, events, I.V., placement, higher studies, projects, and primary tutor-to-class assignment authority. |
| `TUTOR` | `requireTutorClassScope` | Strictly scoped to `assignedClassGroupIds` derived from active `tutor_assignments`. Cannot read/edit/print unrelated classes or add/delete outside assigned classes. |
| `FACULTY` | `requireFacultyScope` | Permitted department views, own profile, labs (full edit if Lab In-Charge of that lab), Industrial Visits (full edit if assigned I.V. In-Charge), guided projects. |
| `STUDENT` | `requireStudentSelfScope` | Own profile summary, own project & submission status, own placement/higher-studies (if published/own), published events, lab info, class/lab timetables. Cannot view classmates' private records or confidential notes. |

---

## 3. Data Integrity Rules (No Duplication)

- **One Student Identity:** Every student exists once in `dcn_students` (`id`, `reg_no`, `roll_no`, `class_group_id`, `admission_type`, `status`). Admission Management updates/creates `dcn_students` + `dcn_admissions` directly.
- **No Unconfirmed Fabricated Facts:** All demonstration rows carry explicit `isDemoData: true` metadata and visible `DEMO DATA` badges in the UI.
- **Configurable Institutional Policies (`dcn_settings`):** Class sections per year, tutor assignment policy, co-tutor toggle, confidential field visibility, Recycle Bin retention, Lab In-Charge edit rights, MOE expansion & custom fields, timetable working days & periods, project-enabled years, final project approver, student placement visibility, and optional AI assistant flag.
- **Soft Delete Safety:** Deleting a student moves a full snapshot to the Recycle Bin with actor, timestamp, and reason. Permanent deletion requires explicit confirmation and writes an audit history record.
- **Timetable Source of Truth:** Draft → Validation (hard constraint conflict checks) → Published/Active → Archived. Faculty Free-Hour Finder queries *only* the currently Published/Active timetable version.
