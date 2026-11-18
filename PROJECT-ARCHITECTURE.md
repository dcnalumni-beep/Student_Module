# Student Module — AI-Powered Student Management System
## MASTER PROJECT ARCHITECTURE DOCUMENT

**Document Identifier:** `PROJECT-ARCHITECTURE.md`  
**Official Project Name:** **Student Module – AI-Powered Student Management System** (referenced as **Student Module**)  
**Project Workspace:** `D:\STUDENT_MODULE`  
**Target Environment:** Engineering College Institutional ERP (10,000+ Students, 500+ Faculty, 20+ Departments)  
**Authoritative Architectural Phase:** **Phase 1 — Complete System Architecture Design**  
**Authoritative Date:** November 2026  
**Architect Roles:** Principal Software Architect, Senior Full-Stack Developer, Database Architect, UI/UX Designer, AI Engineer, Security Engineer  

---

### Executive Architectural Vision

The **Student Module** is an enterprise-grade, comprehensive, modern, scalable, and secure college Enterprise Resource Planning (ERP) platform designed specifically for higher educational institutions. It unifies all academic, administrative, financial, curricular, attendance, and examination workflows into a single cohesive ecosystem, augmented by intelligent AI services for early academic intervention, personalized study scheduling, and student academic mentorship.

```
+----------------------------------------------------------------------------------------------------+
|                                    STUDENT MODULE ERP ECOSYSTEM                                    |
+----------------------------------------------------------------------------------------------------+
|  [React + Vite + Tailwind SPA] <--(HTTPS / REST / SSE)--> [Node.js Express REST API Gateway]       |
|                                                                    │                               |
|                                         ┌──────────────────────────┴──────────────────────────┐    |
|                                         ▼                                                     ▼    |
|                        [MySQL 26.10 / 8.4 LTS Database]                       [FastAPI AI Service] |
|                        (42 Relational 3NF Entities)                           (Scikit-Learn / LLM) |
+----------------------------------------------------------------------------------------------------+
```

---

## 1. System Topology & Multi-Tier Architecture

The system is architected as an asynchronous, decoupled, multi-tier distributed application:

```
========================================================================================================
TIER 1: PRESENTATION LAYER (CLIENT WEB SPA)
========================================================================================================
- Technology: React 18+, Vite, TypeScript / Modern ES, Tailwind CSS 3.4+.
- Delivery: Standalone single-page application served via Nginx reverse proxy.
- State & Communication: React Context, Custom Hooks, Axios with JWT interceptors, Recharts.
- Design Language: Modern Minimalist University ERP Dashboard (Dual Light / Dark themes).

========================================================================================================
TIER 2: APPLICATION & SECURITY GATEWAY (CORE BACKEND)
========================================================================================================
- Technology: Node.js (v20+ LTS), Express.js (v4.19+).
- Pattern: Layered Controller-Service-Repository (CSR) with Centralized Error Handling.
- Responsibilities:
  1. API Gateway, route handling, and rate limiting.
  2. Stateless JWT authentication (access & refresh tokens) and bcrypt password verification.
  3. Scoped Role-Based Access Control (RBAC) across 8 institutional personas.
  4. ACID transaction boundaries, financial ledger calculations via exact `decimal.js`.
  5. File upload validation (Multer) and secure private document streaming.
  6. Secure inter-service dispatch to the AI Python microservice.

========================================================================================================
TIER 3: DATA PERSISTENCE & AUDIT LEDGER (DATABASE)
========================================================================================================
- Technology: MySQL Community Server (Targeting 26.10.0 development, 8.4 LTS / 9.7 LTS production).
- Storage Engine: InnoDB exclusively across all tables.
- Charset & Collation: utf8mb4 / utf8mb4_unicode_ci.
- Schema: 42 fully normalized (3NF) relational tables organized into 13 versioned migrations.
- Key Invariants:
  - Database-engine slot mutual exclusion (attendance_slot_reservations).
  - Single active semester progression via stored generated column index.
  - Compensating financial ledger with immutable settled receipts and refund lineage.

========================================================================================================
TIER 4: INTELLIGENT COGNITIVE SERVICES (AI MICROSERVICE)
========================================================================================================
- Technology: Python 3.11+, FastAPI, Scikit-learn, Sentence-Transformers, Google Gemini API.
- Pattern: Independent stateless microservice communicating strictly via internal mTLS / token-authenticated REST.
- Responsibilities:
  1. Deterministic Tabular Risk Scoring: Student attendance and performance early-warning models.
  2. Retrieval-Augmented Generation (RAG): Verified syllabus questions & academic regulation queries.
  3. Personalized Study Timetable Generation: Output constrained to strict JSON schemas.
  4. Privacy Guardrail: Zero direct database connectivity; receives sanitized academic context from Node.js.
========================================================================================================
```

---

## 2. Cross-Tier Communication & Security Boundaries

### 2.1 Network Security Zones
```
[ Untrusted Public Internet ]
           │
           ▼  HTTPS (Port 443)
[ Nginx Reverse Proxy / SSL Termination / Rate Limiter ]
     │                                           │
     ▼ (Port 5173 / Static SPA)                  ▼ (Port 5000 / HTTP Localhost)
[ Frontend React App ]                   [ Node.js Express REST API ]
                                                │                    │
                                                ▼ (Port 3306)        ▼ (Port 8000 Internal)
                                      [ MySQL Database ]     [ Python FastAPI AI ]
```

### 2.2 Security Invariants & Defense-in-Depth
1. **Network Isolation:** The MySQL database and Python AI microservice bind exclusively to `127.0.0.1` (or a private container network). They are never exposed directly to the public Internet.
2. **Stateless JWT with Token Revocation:**
   - **Access Token:** Short-lived (15 minutes), digitally signed with HMAC-SHA256 (`HS256`). Contains user identity, primary role, and department jurisdiction.
   - **Refresh Token:** Long-lived (7 days), stored in an `httpOnly`, `Secure`, `SameSite=Strict` cookie, with token hash persisted in `user_sessions` to permit immediate revocation.
3. **Database Protection:**
   - Zero dynamic SQL string concatenation. All queries use parameterized prepared statements via `mysql2/promise`.
   - Dedicated application user (`studentmodule_app`) granted only DML permissions (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), preventing accidental schema alteration or administrative exploitation.
4. **Zero Float Financial Policy:**
   - Float operations are prohibited on monetary amounts. The backend uses `decimal.js` with 20-digit precision and `ROUND_HALF_UP` commercial rounding, storing results as exact strings in MySQL `DECIMAL(12, 2)`.
5. **Private Document Storage:**
   - Student identity documents (Aadhaar, transfer certificates, community certificates) are stored outside the web root. Files are referenced via opaque UUIDs and downloaded solely through authenticated, RBAC-checked streaming endpoints.
6. **No Third-Party System Interference:**
   - The Student Module operates independently and maintains zero connectivity to the separate Alumni Management System database.

---

## 3. High-Level Subsystem Inventory (All 23 Modules)

The platform organizes 23 business modules into logical functional clusters:

| # | Module Cluster | Included Modules | Core Responsibilities |
| :-: | :--- | :--- | :--- |
| **1** | **Executive & Navigation** | 1. Dashboard<br>17. Notification Management<br>22. System Settings | Real-time KPI widgets, broadcast notices, institutional calendar, theme and configuration. |
| **2** | **Admissions & Student Life** | 2. Student Management<br>14. Assignment Management<br>16. Library Management | Master student demographics, digital coursework submissions, library catalog and book circulation. |
| **3** | **Faculty & Workload** | 3. Faculty Management<br>10. Timetable Management | Faculty employment directory, departmental workload balancing, collision-free weekly period scheduling. |
| **4** | **Institutional Hierarchy** | 4. Department Management<br>5. Course Management<br>6. Subject Management<br>7. Academic Year Management<br>8. Semester Management<br>9. Section Management | Academic infrastructure, degree curricula, semester dates, cohort batches, and class section subdivisions. |
| **5** | **Academics & Evaluation** | 11. Attendance Management<br>12. Examination Management<br>13. Results and Grade Management | Period roll-calls, attendance shortage alerts (<75%), exam series scheduling, marks entry, GPA/CGPA. |
| **6** | **Financial Accounting** | 15. Fees Management | Multi-term fee structures, student dues assessment, receipts, compensating refunds, and reversals. |
| **7** | **Artificial Intelligence** | 18. AI Assistant<br>19. Reports and Analytics | Conversational student advisor, predictive early-intervention risk scores, study planner, Recharts analytics. |
| **8** | **Governance & Compliance** | 20. User Management<br>21. Role and Permission Management<br>23. Audit Logs | Master credentials, RBAC assignment across 8 roles, immutable security and financial audit trail. |

---

## 4. Institutional User Personas (8 Roles)

The platform implements Scoped Role-Based Access Control (RBAC) across 8 distinct institutional roles:

```
                                  [SUPER ADMIN]
                                        │ (System Administration)
                                        ▼
                                   [PRINCIPAL]
                                        │ (Institutional Leadership)
                ┌───────────────────────┼───────────────────────┐
                ▼                       ▼                       ▼
              [HOD]               [ACCOUNTANT]             [LIBRARIAN]
        (Department Head)      (Finance & Cashier)     (Books & Loans)
                │                       │                       │
                ▼                       └───────────┬───────────┘
            [FACULTY]                               ▼
       (Teaching & Mentoring)             [ADMINISTRATIVE STAFF]
                │                           (Student Admissions)
                ├───────────────────────────────────┐
                ▼                                   ▼
            [STUDENT]                           [PARENT]
       (Academic Beneficiary)             (Guardian Stakeholder)
```

1. **Super Admin:** Full unrestricted system access, database backups, user provisioning, role assignments, system logs.
2. **Principal:** Executive institutional oversight, read-only cross-departmental analytics, circular broadcasts, academic exam approvals.
3. **Head of Department (HOD):** Departmental administration, faculty workload allocation, class timetables, internal mark verifications and locking.
4. **Faculty:** Class roll-calls, assignment publishing and grading, raw internal marks entry, student mentorship notes.
5. **Student:** Personal timetable, real-time attendance percentage, exam grades, assignment submissions, fee receipts, AI assistant.
6. **Administrative Staff:** Student admissions, demographic profile updates, certificate uploads, section transfers.
7. **Accountant:** Fee structure configuration, installment fee collection, receipt generation, compensating refunds, defaulter tracking.
8. **Librarian:** Book catalog management, borrowing/return checkouts, overdue fine assessments, lost book adjustments.

---

## 5. Technical Stack Standards

```
+-------------------+--------------------------------------------------------------------------------+
| Layer             | Selected Technologies & Version Standards                                      |
+-------------------+--------------------------------------------------------------------------------+
| Frontend Client   | React 18.3+, Vite 5.x, TypeScript / Modern ES, Tailwind CSS 3.4+               |
| Routing & State   | React Router v6, React Context API, Custom Hooks, Axios 1.7+                   |
| UI Components     | Lucide React (Icons), React Hook Form 7.x, Zod 3.x (Validation), Recharts 2.x |
| Backend API       | Node.js 20+ LTS, Express.js 4.19+, express-session, helmet, cors, morgan, zlib |
| Authentication    | JSON Web Tokens (jsonwebtoken 9.x), bcrypt 5.1+ (cost factor 12)               |
| Database Engine   | MySQL Server 26.10.0 (Dev) / 8.4 LTS / 9.7 LTS (Prod) (InnoDB, utf8mb4)        |
| DB Client Driver  | mysql2 3.9+ with decimalNumbers: false (Exact decimal string representation)   |
| AI Microservice   | Python 3.11+, FastAPI 0.111+, Uvicorn, Scikit-learn 1.4+, Pydantic v2          |
| AI / LLM Engine   | Google Gemini API (Interactions / 1.5 Flash), Sentence-Transformers            |
| Code Quality      | ESLint 8+, Prettier 3+, Jest / Supertest (Backend), Vitest (Frontend)         |
+-------------------+--------------------------------------------------------------------------------+
```

---

## 6. Portability, Reliability & Deployment Principles

1. **Zero Personal Laptop Dependencies:**
   - Configuration is entirely environment-driven via `.env`.
   - File paths are relative to the project root (`D:\STUDENT_MODULE\`).
   - SQL scripts are written with platform-agnostic standard SQL:2016 grammar, running identically on Windows PowerShell and Linux Bash.
2. **Reliability Invariants:**
   - Database migrations are idempotent (`CREATE TABLE IF NOT EXISTS`, explicit constraint naming).
   - Concurrency conflicts during class attendance are handled via table-level slot reservations and 3-attempt exponential retry backoffs.
   - Financial ledger entries are immutable; settled cash payments are never deleted or mutated to `'REFUNDED'`.
3. **Institutional Data Independence:**
   - When actual college student datasets become available, field mapping and versioned migration delta scripts will be introduced without breaking baseline relationships. Synthetic data used for initial development is strictly isolated.

