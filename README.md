# DCN Department Management System
**PSG Polytechnic College, Coimbatore — Department of Computer Networking (DCN)**

A focused, department-level **Student Database and Departmental Information Management System** supporting **First Year, Second Year, and Third Year** DCN students (Regular & Lateral Entry).

---

## Key Modules
1. **Student Database** (Core) — Central roster, Year 1–3 filters, Regular/Lateral tracking, CSV Import/Export, preserved **OCR Paper Record Scanner**, **Recycle Bin**, and **Single-Sheet A4 Printable Student Profile** (`@media print`).
2. **Admission Management** — Directly linked to the central Student Database (zero duplicate identities).
3. **Tutor Management** — Assigned-class dashboard, internal tutor-to-class links (no separate sidebar item), **Class Committee** minutes, and strictly confidential **Ward Meetings**.
4. **Lab Management** — Dedicated pages for **Wireless Network Lab**, **Computer Networking Lab**, and **IoT Lab** (hardware, software/versions, facilities, layout, read-only lab timetable from Published version). *CCNA is listed strictly as a technical course, not a lab.*
5. **Timetable Management** — Class, Faculty, Lab, Non-Teaching & Consolidated views, **Faculty Free-Hour Finder**, CSV upload with validation, constraint-based draft generator, and **Draft → Validated → Published → Archived** version history.
6. **Faculty Management** — DCN faculty directory & Admin CRUD (excludes lab hardware/software/timetable).
7. **Placement & Higher Studies** — Separate tracking tables, **Admin-only** writes, aggregate + own-record visibility for Students.
8. **Association Activities & Events** — Workshops, seminars, competitions, CCNA activities (Industrial Visits excluded).
9. **Industry Interaction** — **A:** Technical Courses, Configurable **MOE**, Journals & Publications (Admin edits). **B:** Industrial Visits (assigned In-Charge Faculty edits).
10. **Project Management** — Flexible year configuration, Individual/Team projects, Guide links, submission monitoring (`Proposal`, `Report`, `PPT`).
11. **Settings & System Management** — Configurable institutional policies, flexible Class Groups (`DCN-1A`, `DCN-2B`, etc.), User Accounts, Role Permission Matrix, and Activity History.

## Exact 5 Roles
`ADMIN` • `HOD` • `TUTOR` • `FACULTY` • `STUDENT`

## Quick Start (Local)
```powershell
# 1. Start Frontend
npm --prefix frontend run dev
# Opens http://localhost:5173/

# 2. Optional: Start Backend API (once migration 014 is approved & executed)
npm --prefix backend start
```

## Database Safety
- Existing migrations `001`–`013` are **untouched**.
- New additive migration: [`database/migrations/014_dcn_department_system.sql`](database/migrations/014_dcn_department_system.sql) — **NOT executed yet**.
- All initial demonstration records are clearly tagged **`DEMO DATA`**.

See [`FINAL_IMPLEMENTATION_REPORT.md`](FINAL_IMPLEMENTATION_REPORT.md), [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md), [`ROLE_PERMISSION_MATRIX.md`](ROLE_PERMISSION_MATRIX.md), [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md), [`TESTING_REPORT.md`](TESTING_REPORT.md), and [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) for full details.
