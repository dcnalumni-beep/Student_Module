# EduSphere: AI-Powered Student Management System
## Document 3: Complete System Architecture & Data Communication Flow

---

### 1. Architectural Philosophy & Principles

The EduSphere architecture follows the **Clean Layered Architecture** paradigm combined with the **Service-Repository Pattern**. The design is governed by five foundational architectural principles:

1. **Separation of Concerns (SoC):** The presentation layer (React SPA), API routing, domain business logic, data access, and AI intelligence subsystems are strictly decoupled. No business rules leak into database queries, and no SQL leaks into UI controllers.
2. **Zero-Trust Security & Deep Defenses:** Every incoming HTTP request must traverse authentication, session validation, route authorization, tenant/role scoping, and input sanitization before reaching core business services.
3. **Deterministic Persistence & ACID Isolation:** All multi-step academic mutations (e.g., student enrollment, fee payments, exam grade publication) are wrapped inside atomic database transactions with rollback guarantees.
4. **AI Air-Gapping & Contextual Mediation:** The AI subsystem operates strictly in an advisory, read-only capacity. It is completely isolated from the raw database and can only receive pre-filtered, backend-authorized JSON context. It has **zero access to execute SQL**.
5. **Observability & Auditability:** Every privileged action (e.g., mark alterations, fee concessions, role reassignments) produces an immutable audit record containing user identity, IP address, timestamp, and pre/post-mutation diffs.

---

### 2. High-Level System Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientTier ["1. User Interface & Client Tier"]
        UI_Browser["Web Browser (Desktop / Tablet / Mobile)"]
        SPA["React SPA (Vite, Tailwind CSS, Lucide Icons)"]
        State["State Store (Zustand & Server Cache)"]
        AxiosClient["Axios HTTP Client with Interceptors"]
        
        UI_Browser <--> SPA
        SPA <--> State
        SPA <--> AxiosClient
    end

    subgraph IngressTier ["2. Network & Ingress Tier"]
        ReverseProxy["Nginx Reverse Proxy / SSL Termination"]
        StaticAssets["Static Asset Storage (HTML, CSS, JS Bundles)"]
        
        AxiosClient -->|"HTTPS / REST (JSON + Cookies)"| ReverseProxy
        ReverseProxy -->|"Serve Static Build"| StaticAssets
    end

    subgraph BackendTier ["3. Backend Application Tier (Node.js & Express)"]
        Router["Express Router & API Dispatcher"]
        
        subgraph SecurityGateways ["Security & Gateway Middlewares"]
            MW_Helmet["Helmet & Security Headers"]
            MW_CORS["CORS Configuration"]
            MW_RateLimit["Rate Limiter (Brute-force / AI protection)"]
            MW_Session["Session Parser (express-session)"]
            MW_RBAC["Role & Permission Authorizer (RBAC)"]
            MW_Sanitize["Input Validation & Sanitization (Zod)"]
        end

        subgraph CoreBusinessLogic ["Business Logic & Service Layer"]
            AuthService["Auth & User Service"]
            StudentService["Student Lifecycle Service"]
            FacultyService["Faculty & Workload Service"]
            AttendanceService["Attendance Calculation Service"]
            ExamService["Examination & Grading Service (GPA/CGPA)"]
            TimetableService["Timetable Conflict Service"]
            FeeService["Fee Collection & Ledger Service"]
            LibraryService["Library Circulation Service"]
            NotificationService["Notification & Dispatch Service"]
            AuditService["Security Audit Logging Service"]
        end

        subgraph DataAccessLayer ["Data Access & Repository Layer"]
            DBPool["MySQL Connection Pool (mysql2/promise)"]
            Repo_User["User & Auth Repository"]
            Repo_Student["Student Repository"]
            Repo_Academic["Academic & Marks Repository"]
            Repo_Finance["Fee & Ledger Repository"]
            Repo_Audit["Audit Log Repository"]
        end

        ReverseProxy -->|"Proxy /api/*"| Router
        Router --> SecurityGateways
        SecurityGateways --> CoreBusinessLogic
        CoreBusinessLogic --> DataAccessLayer
    end

    subgraph DataStorageTier ["4. Persistent Storage Tier"]
        MySQL_DB[("MySQL Community Server (InnoDB Engine)
        - utf8mb4 Collation
        - ACID Transactions
        - Row-Level Locking")]
        SessionTable[("Table: user_sessions
        (Server-side Session State)")]
        LocalVault[("Institutional File Storage Vault
        - Private Student Documents
        - Assignment Submissions
        - System Backups")]

        DataAccessLayer <-->|"Parameterized SQL Queries"| MySQL_DB
        MW_Session <-->|"Session Read/Write"| SessionTable
        CoreBusinessLogic <-->|"Secure File I/O (Private Stream)"| LocalVault
    end

    subgraph AISubsystemTier ["5. AI Augmentation Subsystem"]
        AIGateway["AI Gateway & Sanitization Broker"]
        PromptEngine["System Prompt & Context Formatter"]
        RAGIndex["Institutional Knowledge Base & RAG Index
        (Syllabus, Academic Handbook, Regulations)"]
        
        subgraph Providers ["Configurable AI Providers"]
            GeminiAPI["Google Gemini 1.5/2.0 API (Primary Cloud)"]
            OpenAIAPI["OpenAI GPT-4o-mini (Cloud Fallback)"]
            OllamaInstance["Ollama Local LLM (On-Premise Offline)"]
        end

        CoreBusinessLogic -->|"Authorized Context (Sanitized JSON)"| AIGateway
        AIGateway --> PromptEngine
        PromptEngine <-->|"Semantic Document Retrieval"| RAGIndex
        PromptEngine --> Providers
        Providers -->|"Structured Text / JSON Stream"| AIGateway
        AIGateway -->|"Validated Response"| CoreBusinessLogic
    end

    subgraph ExternalServicesTier ["6. External Services Tier"]
        MailGateway["SMTP Mail Server (Institutional Alerts)"]
        SMSGateway["SMS Gateway API (Emergency / Attendance Alerts)"]
        ImportParser["Excel / CSV Stream Ingestion Pipeline"]

        NotificationService --> MailGateway
        NotificationService --> SMSGateway
        StudentService <--> ImportParser
    end
```

---

### 3. Detailed Responsibilities of Every Architectural Component

#### 3.1 User Interface & Client Tier
- **Web Browser:** Executes the client-side single-page application. Handles responsive rendering across mobile, tablet, and desktop viewports.
- **React SPA:** High-density, institutional-grade user interface composed of role-specific dashboards, searchable data tables, filterable schedules, and form wizards.
- **State Store (Zustand & Cache):** Maintains ephemeral user state (authenticated user metadata, active navigation drawer, theme preferences, temporary filter criteria) while synchronizing server data.
- **Axios Client:** Centralized HTTP transport configured with `withCredentials: true` (ensuring session cookies are automatically dispatched). Implements response interceptors that catch `401 Unauthorized` (redirecting to login) and `403 Forbidden` (notifying insufficient permissions).

#### 3.2 Ingress & Network Tier
- **Nginx Reverse Proxy:** Terminates incoming SSL/TLS connections, serves pre-built static frontend assets (`index.html`, CSS, JS chunks) directly from disk with aggressive caching headers, and proxies `/api/*` traffic to the upstream Node.js backend.
- **Security Boundaries:** Enforces maximum request body limits (e.g., 20MB for document uploads, 1MB for standard JSON) and mitigates network-level flooding.

#### 3.3 Backend Application Tier (Node.js & Express)
- **Express Router:** Deconstructs incoming REST requests into modular route paths (`/api/v1/students`, `/api/v1/attendance`, `/api/v1/examinations`).
- **Security Gateways (Middleware Pipeline):**
  - *Helmet:* Sets security headers including `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and strict `Content-Security-Policy`.
  - *Rate Limiter:* Throttles authentication attempts (maximum 5 attempts per 15 minutes per IP) and AI assistant queries (maximum 20 queries per hour per student).
  - *Session Middleware:* Extracts the signed session ID cookie, queries `user_sessions`, and attaches `req.session.user` to the request pipeline.
  - *RBAC Middleware:* Intercepts requests, compares `req.session.user.role` against required permissions, and verifies tenant/department scoping.
  - *Input Validation (Zod):* Validates the schema, types, and constraints of `req.body`, `req.query`, and `req.params`. Rejects malformed payloads with descriptive 400 Bad Request responses before any business logic executes.
- **Core Business Logic (Service Layer):**
  - Encapsulates pure institutional domain rules.
  - Computes continuous assessment scores, weighted GPA/CGPA conversions, attendance percentage shortages, timetable conflicts, and library fine accruals.
  - Orchestrates multi-table operations inside transactional boundaries.
- **Data Access & Repository Layer:**
  - Isolates raw SQL execution from business services.
  - Manages the `mysql2/promise` connection pool.
  - Employs 100% parameterized queries (`?` parameter binding) to eliminate SQL injection vulnerabilities.

#### 3.4 Persistent Storage Tier
- **MySQL Community Server (InnoDB):** Stores structured institutional records. Guarantees relational integrity via foreign key cascades and checks, row-level concurrency locking, and full ACID guarantees.
- **`user_sessions` Table:** Centralized server-side session registry allowing immediate revocation of compromised accounts.
- **Institutional File Storage Vault:** A non-public, access-controlled directory stored outside the web root. Files (student identity cards, grade certificates, assignment submissions) are renamed with cryptographically random UUIDs and accessed exclusively through streaming authorization endpoints.

#### 3.5 AI Augmentation Subsystem
- **AI Gateway & Sanitization Broker:** Acts as an air-gap between external AI models and the institutional backend. Enforces privacy rules: strips student PII (e.g., phone numbers, home addresses, national IDs) before sending prompts.
- **Prompt Engine:** Dynamically constructs structured system prompts incorporating institutional rules, specific subject syllabi, and student-scoped academic context.
- **RAG Index:** Semantic vector repository holding chunks of the college academic handbook, examination bylaws, and course syllabi.
- **AI Providers (Gemini / OpenAI / Ollama):** Executes inference. Provides real-time streaming tokens back to the frontend assistant chat widget.

#### 3.6 External Services Tier
- **SMTP Mail & SMS Gateway:** Dispatches automated email digests, urgent attendance shortage warnings (<75%), and examination schedule notifications to students and parents.
- **Import Parser Pipeline:** Streams large `.xlsx` and `.csv` files into memory, validates each row against Zod schemas, stages valid records, and executes atomic bulk insertions into MySQL.

---

### 4. End-to-End Data Communication Flows

#### 4.1 Scenario 1: User Authentication & Role-Based Session Bootstrap

```mermaid
sequenceDiagram
    autonumber
    actor User as User (e.g. Faculty)
    participant UI as React Frontend
    participant API as Express API
    participant MW as Auth & RateLimit MW
    participant Svc as AuthService
    participant DB as MySQL Database
    participant Sess as Session Store (MySQL)

    User->>UI: Enters Email & Password
    UI->>API: POST /api/v1/auth/login {email, password}
    API->>MW: Check Rate Limiter (IP-based)
    MW-->>API: Rate Limit OK
    API->>Svc: authenticateUser(email, password)
    Svc->>DB: SELECT * FROM users WHERE email = ?
    DB-->>Svc: Returns User Record (with hashed password)
    Svc->>Svc: bcrypt.compare(password, user.password_hash)
    alt Password Invalid
        Svc-->>API: Throw InvalidCredentialsError
        API-->>UI: 401 Unauthorized ("Invalid credentials")
        UI-->>User: Display error toast
    else Password Valid
        Svc->>DB: Fetch user permissions & role details
        DB-->>Svc: Returns Role (e.g. "FACULTY") & Permissions
        Svc->>Sess: Store session {userId, role, departmentId, permissions}
        Sess-->>API: Generates Session ID
        API->>DB: INSERT INTO audit_logs (LOGIN_SUCCESS, userId, IP)
        API-->>UI: 200 OK + Set-Cookie: edusphere_sid=... (HttpOnly, Secure)
        UI->>UI: Store user metadata in Zustand store
        UI->>UI: Redirect to Role-Specific Dashboard (/faculty/dashboard)
        UI-->>User: Display Faculty Dashboard
    end
```

---

#### 4.2 Scenario 2: Batch Student Attendance Logging & Low-Attendance Trigger

```mermaid
sequenceDiagram
    autonumber
    actor Faculty as Faculty Member
    participant UI as React Frontend
    participant API as Express API
    participant RBAC as RBAC & Scope Middleware
    participant AttSvc as AttendanceService
    participant DB as MySQL Database
    participant NotifSvc as NotificationService

    Faculty->>UI: Selects Subject, Date & Marks Roster (P/A/L)
    UI->>API: POST /api/v1/attendance/sessions (Session Details + Student List)
    API->>RBAC: Verify Role in ('FACULTY', 'HOD') AND Subject allocated to Faculty
    RBAC-->>API: Authorization Approved
    API->>AttSvc: recordBatchAttendance(payload)
    AttSvc->>DB: BEGIN TRANSACTION
    AttSvc->>DB: INSERT INTO attendance_sessions (...)
    AttSvc->>DB: INSERT INTO attendance_records (session_id, student_id, status) VALUES (...)
    AttSvc->>DB: Recompute cumulative attendance % for affected students
    DB-->>AttSvc: Return updated percentages
    AttSvc->>AttSvc: Identify students with attendance < 75%
    alt At-Risk Students Found (<75%)
        AttSvc->>NotifSvc: triggerShortageAlert(studentIds, subjectCode, currentPercentage)
        NotifSvc->>DB: INSERT INTO notifications (student_id, title, alert_type)
    end
    AttSvc->>DB: COMMIT TRANSACTION
    DB-->>AttSvc: Transaction Committed
    AttSvc-->>API: {success: true, recordedCount: 60, flaggedShortageCount: 3}
    API-->>UI: 201 Created (Payload summary)
    UI-->>Faculty: Display success banner with flagged shortage count
```

---

#### 4.3 Scenario 3: Secure AI Academic Assistant Query Flow (Zero Direct SQL)

```mermaid
sequenceDiagram
    autonumber
    actor Student as Student
    participant UI as React Assistant Widget
    participant API as Express API
    participant Session as Session & RBAC MW
    participant AISvc as AIAssistantService
    participant DB as MySQL Database
    participant RAG as RAG Document Retriever
    participant LLM as AI Provider (Gemini / Ollama)

    Student->>UI: "What topics are in my upcoming Operating Systems Internal Exam, and am I eligible?"
    UI->>API: POST /api/v1/ai/assistant/chat {query: "..."}
    API->>Session: Validate active Student Session (Extract studentId: 1042)
    Session-->>API: Authorized
    API->>AISvc: processStudentQuery(studentId: 1042, userQuery)
    
    rect rgb(240, 248, 255)
        note over AISvc,DB: Deterministic Backend Context Assembly (No AI SQL Execution)
        AISvc->>DB: SELECT subjects, attendance_percentage FROM student_academic_status WHERE student_id = 1042
        DB-->>AISvc: {OS_attendance: "81%", OS_exam_date: "2026-11-20", exam_name: "Internal 2"}
    end

    rect rgb(255, 250, 240)
        note over AISvc,RAG: Institutional RAG Knowledge Retrieval
        AISvc->>RAG: searchSyllabusAndRegulations("Operating Systems Internal 2 syllabus rules")
        RAG-->>AISvc: Returns verified excerpts: [Unit 3: Memory Management, Paging, Virtual Memory; Rule: Minimum 75% required]
    end

    AISvc->>AISvc: Assemble Prompt Envelope (System Rules + Verified Context + Sanitized Student Status + User Query)
    AISvc->>LLM: Send Structured Prompt Envelope (Strictly bounded context)
    LLM-->>AISvc: Generated Answer: "Your OS attendance is 81%, so you are eligible. Internal 2 covers Unit 3: Memory Management..."
    AISvc->>AISvc: Output Validator (Check for hallucinated data or SQL)
    AISvc->>DB: INSERT INTO ai_chat_messages (student_id, query, response)
    AISvc-->>API: Return response payload
    API-->>UI: 200 OK {response: "..."}
    UI-->>Student: Renders structured response with syllabus highlights
```

---

#### 4.4 Scenario 4: CSV/Excel Bulk Student Record Ingestion with Rollback

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Super Admin / HOD
    participant UI as React Admin Portal
    participant API as Express API
    participant Svc as StudentImportService
    participant Parser as Excel/CSV Stream Parser
    participant DB as MySQL Database

    Admin->>UI: Uploads "students_batch_2026.xlsx"
    UI->>API: POST /api/v1/students/import (multipart/form-data)
    API->>Svc: importStudentDataset(fileBuffer, departmentId)
    Svc->>Parser: Stream & parse rows
    Parser-->>Svc: 120 Parsed Rows
    Svc->>Svc: Validate every row against Zod schema (RegNo, Email format, DOB, Batch)
    alt Schema Validation Fails on Row 45
        Svc-->>API: Return ValidationReport (Errors on row 45: "Invalid Date of Birth")
        API-->>UI: 422 Unprocessable Entity (Detailed Row Errors)
        UI-->>Admin: Show error modal highlighting exact invalid rows
    else All Rows Validated
        Svc->>DB: BEGIN TRANSACTION
        loop For each validated row
            Svc->>DB: INSERT INTO users (...)
            Svc->>DB: INSERT INTO students (...)
        end
        alt Any Database Constraint Fails (e.g. Duplicate Registration No)
            DB-->>Svc: Error: ER_DUP_ENTRY 'REG-2026-099'
            Svc->>DB: ROLLBACK TRANSACTION
            Svc-->>API: Throw ImportFailedError("Registration Number already exists")
            API-->>UI: 409 Conflict
            UI-->>Admin: Show alert ("Import aborted. Zero rows inserted.")
        else All Inserts Succeed
            Svc->>DB: COMMIT TRANSACTION
            Svc->>DB: INSERT INTO audit_logs ("BULK_STUDENT_IMPORT", rowCount: 120)
            Svc-->>API: {success: true, importedCount: 120}
            API-->>UI: 201 Created
            UI-->>Admin: Success toast: "120 student profiles created successfully"
        end
    end
```

---

### 5. Architectural Invariant Checks & Guarantees

1. **No Data Modification without Active Session:** Every route except `/api/v1/auth/login` and `/api/v1/auth/forgot-password` requires an active session cookie.
2. **Departmental Scoping (Multi-Tenant by Department):** HODs and Faculty cannot view or alter student records belonging to another academic department unless explicitly assigned as cross-departmental elective instructors.
3. **Audit Trail Completeness:** The `audit_logs` table is strictly append-only. No user, including the Super Admin, is granted `UPDATE` or `DELETE` permissions on `audit_logs` at the database level.

