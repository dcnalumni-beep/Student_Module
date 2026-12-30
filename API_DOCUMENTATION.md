# API DOCUMENTATION — DCN Department Management System (`/api/v1/dcn`)

All endpoints require authentication (`Authorization: Bearer <jwt>` or HTTP-only cookie) and reject inactive accounts.

## Live Policy & Engine Endpoints (Work Without Migration `014`)
| Method | Endpoint | Allowed Roles | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dcn/status` | All 5 DCN roles | Reports DCN identity & whether migration `014` tables exist in MySQL |
| `POST` | `/api/v1/dcn/timetables/validate` | `ADMIN`, `HOD` | Validates slot array against hard class/faculty/lab/room conflict constraints |
| `POST` | `/api/v1/dcn/timetables/generate` | `ADMIN` | Runs constraint-based generator (Draft only; multi-period lab blocks placed first) |
| `POST` | `/api/v1/dcn/timetables/free-hours` | `ADMIN`, `HOD`, `TUTOR`, `FACULTY` | Queries `PUBLISHED` timetable version for exact Free/Occupied faculty status |

## Migration-Aware Departmental Endpoints (Return `503 MIGRATION_PENDING` Until `014` Is Approved & Executed)
| Method | Endpoint | Allowed Roles | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dcn/students` | All 5 DCN roles | Class-scoped & redacted per role |
| `GET` | `/api/v1/dcn/admissions` | `ADMIN`, `HOD`, `TUTOR` | Linked 1:1 with central student records |
| `GET` | `/api/v1/dcn/class-committees` | `ADMIN`, `HOD`, `TUTOR` | Class-level minutes |
| `GET` | `/api/v1/dcn/ward-meetings` | **`HOD`, `TUTOR` ONLY** | `ADMIN`, `FACULTY`, `STUDENT` receive `403` |
| `GET` | `/api/v1/dcn/faculty` | All 5 DCN roles | Excludes lab hardware/software/timetable |
| `GET` | `/api/v1/dcn/labs` | All 5 DCN roles | Wireless Network, Computer Networking, IoT |
| `GET` | `/api/v1/dcn/placements` | All 5 DCN roles | Separate from Higher Studies |
| `GET` | `/api/v1/dcn/higher-studies` | All 5 DCN roles | Separate from Placement |
| `GET` | `/api/v1/dcn/events` | All 5 DCN roles | Association events (no I.V.) |
| `GET` | `/api/v1/dcn/technical-items` | All 5 DCN roles | Courses, configurable MOE, journals |
| `GET` | `/api/v1/dcn/industrial-visits` | All 5 DCN roles | Dedicated I.V. subsection |
| `GET` | `/api/v1/dcn/projects` | All 5 DCN roles | Individual & team projects |
| `GET` | `/api/v1/dcn/audit-logs` | `ADMIN`, `HOD` | Immutable departmental audit history |

## Preserved Existing Endpoints Used
- `POST /api/v1/students/extract-from-image` — AI Vision OCR extraction with graceful fallback to client-side `tesseract.js`
- `POST /api/v1/auth/login` — JWT authentication
- `GET /api/v1/health` — API health check
