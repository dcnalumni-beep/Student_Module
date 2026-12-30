# IMPLEMENTATION BASELINE
## DCN Department Management System — PSG Polytechnic College, Coimbatore

**Baseline Date:** 2026-12-26  
**Project Root:** `D:\STUDENT_MODULE`  
**Department Scope:** Computer Networking (DCN) — First Year, Second Year, Third Year (Regular & Lateral Entry)  
**Separate Alumni System Status:** Not located inside `D:\STUDENT_MODULE` and strictly untouched.

---

## 1. Existing Technology Stack (Preserved)

| Layer | Technology | Entry / Config |
| --- | --- | --- |
| **Frontend** | React 18.3, Vite 5.4, Tailwind CSS 3.4, React Router 6.28, Lucide Icons, Recharts, Axios, Tesseract.js | `frontend/package.json`, `frontend/vite.config.js` |
| **Backend** | Node.js, Express 4.19, Zod 3.23, JWT, bcryptjs, Helmet, CORS, Morgan, Winston, MySQL2 | `backend/package.json`, `backend/server.js`, `backend/src/app.js` |
| **Database** | MySQL (InnoDB, `utf8mb4`) — Migrations `001` through `013` + `initial_roles_permissions.sql` | `database/migrations/`, `database/seeds/` |

---

## 2. Preserved Reusable Components & Modules

- **UI Primitives (`frontend/src/components/ui/`):** `Badge`, `Button`, `Card`, `DataTable`, `ErrorBoundary`, `Input`, `Modal` (with `size="full"`), `Select`, `StatCard`, `Tabs`.
- **Layout Shell (`frontend/src/components/layout/`):** `AppLayout`, `AuthLayout`, `Header`, `PageHeader`, `Sidebar`.
- **Auth & Theme Context (`frontend/src/context/`):** `AuthContext`, `NotificationContext`, `ThemeContext`.
- **Student Core Utilities (`frontend/src/features/students/`):**
  - `ScanStudentRecordModal.jsx` + `RawTextInspector.jsx` + `recordOcrParser.js` (real on-device Tesseract OCR + backend vision fallback)
  - `RecycleBinPage.jsx` + `studentStore.js` (soft delete, restore, permanent delete, event sync)
  - `AddStudentModal.jsx`
- **Backend Security Foundations:** `helmet`, `cors`, `express-rate-limit`, `requestId`, `validate` (Zod), `errorHandler`, `requireAuth`, `requirePermission`, `requireRole`, `auditRepository`, `express.json({ limit: '10mb' })`.

---

## 3. Existing Database Migrations (UNTOUCHED — Do Not Modify)

`001_create_identity_tables.sql` through `013_create_ai_tables.sql`, plus `seeds/initial_roles_permissions.sql`.  
All new DCN schema requirements will be added strictly via **new additive migration `014_dcn_department_system.sql`** — created on disk for review and **NOT executed** without explicit approval.

---

## 4. Legacy ERP Modules Unmounted From Active Navigation (Preserved on Disk)

Files remain safely on disk (not deleted), removed from active DCN navigation and routes:
- `features/attendance/`
- `features/examinations/`
- `features/assignments/`
- `features/fees/`
- `features/departments/`
- `features/curriculum/`
- `features/health/`
- `features/reports/`
- `features/ai/` (postponed from v1 release per specification)
- `GenericModulePage.jsx` placeholder routes for `library`, `results`, `academic-calendar`.

---

## 5. Known Gaps Fixed During This Implementation

1. `TUTOR` role missing in both `AuthContext.jsx` and backend RBAC middleware/routes.
2. `studentsComparisonData.js` omitted `CN`/`DCN` and used 9 engineering departments.
3. No single-sheet printable A4 student profile or `@media print` CSS rules in `index.css`.
4. No dedicated pages for **Wireless Network Lab**, **Computer Networking Lab**, and **IoT Lab**.
5. No **Faculty Free-Hour Finder**, **Non-Teaching Timetable**, **Consolidated Timetable**, **Excel/CSV Timetable Upload**, **Constraint-Based Generator**, or **Draft → Published → Archived Versioning**.
6. No **Admission Management**, **Tutor Class Committee / Ward Meetings**, **Placement & Higher Studies**, **Association Activities & Events**, **Industry Interaction (Technical Courses / MOE / Journals & Industrial Visits)**, or **Project Management** modules.
7. Backend lacked class-level Tutor scoping, Student ownership checks, Admin confidential-field redaction, Lab In-Charge scoping, and Industrial Visit In-Charge scoping.
