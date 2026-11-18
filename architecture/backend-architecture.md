# EduSphere: AI-Powered Student Management System
## Document 6: Backend Architecture & Service Engineering

---

### 1. Backend Design Philosophy & Layered Model

The EduSphere backend is designed as a **Layered Clean Architecture** application built upon Node.js (v20+ LTS) and Express.js. The architecture strictly enforces a unidirectional data flow:

```
[ HTTP Request ]
       │
       ▼
1. [ Route / Endpoints ] ──────────► Extracts route parameters, applies route-specific middlewares
       │
       ▼
2. [ Middleware Pipeline ] ────────► Security headers, rate limiting, session auth, RBAC, Zod validation
       │
       ▼
3. [ Controller Layer ] ───────────► Parses req.body/params, orchestrates services, shapes HTTP response
       │
       ▼
4. [ Service / Domain Layer ] ─────► Pure business logic, transaction boundaries, GPA calculation, AI orchestration
       │
       ▼
5. [ Repository / DAO Layer ] ─────► Database abstraction, raw SQL parameterized queries, connection pooling
       │
       ▼
[ MySQL 26.x Database ]
```

**Key Architectural Rules:**
1. **Controllers have zero SQL queries:** Controllers only interact with Services and format HTTP responses.
2. **Services have zero HTTP knowledge:** Services never accept `req` or `res` objects. They take pure JavaScript primitives/objects and return plain data or throw typed domain errors.
3. **Transactions are managed at the Service tier:** If a workflow spans multiple repositories (e.g., student enrollment creating a user, student record, and fee liability), the Service obtains a connection from the pool and orchestrates `BEGIN`, `COMMIT`, or `ROLLBACK`.
4. **Parameterized SQL is mandatory:** Every SQL query executed through the Repository layer must use parameter placeholders (`?`). String interpolation in SQL is strictly forbidden.

---

### 2. Recommended Production Folder Structure

```
backend/
├── src/
│   ├── app.js                         # Express application setup & middleware assembly
│   ├── server.js                      # HTTP server listener, graceful shutdown handlers
│   │
│   ├── config/                        # Environment & institutional configuration
│   │   ├── env.config.js              # Validated environment variables (via Zod)
│   │   ├── database.config.js         # MySQL pool connection parameters
│   │   ├── session.config.js          # express-session & cookie settings
│   │   └── ai.config.js               # AI provider keys, model IDs, token limits
│   │
│   ├── constants/                     # System constants & enums
│   │   ├── roles.js                   # SUPER_ADMIN, PRINCIPAL, HOD, FACULTY, STUDENT, PARENT
│   │   ├── permissions.js             # Granular permission codes
│   │   └── http-status.js             # Standardized HTTP status codes
│   │
│   ├── routes/                        # Express API route declarations
│   │   ├── index.js                   # Master router aggregator (/api/v1)
│   │   ├── auth.routes.js             # Login, logout, session check, password reset
│   │   ├── users.routes.js            # User management (Admin)
│   │   ├── departments.routes.js      # Department CRUD & HOD assignments
│   │   ├── courses.routes.js          # Courses, batches, sections
│   │   ├── students.routes.js         # Student profiles, bulk import, documents
│   │   ├── faculty.routes.js          # Faculty profiles, workload allocation
│   │   ├── subjects.routes.js         # Subject curriculum, teacher allocation
│   │   ├── attendance.routes.js       # Daily & period attendance logging, reports
│   │   ├── examinations.routes.js     # Exam schedules, hall tickets
│   │   ├── marks.routes.js            # Marks entry, GPA/CGPA computation, gradebook
│   │   ├── timetables.routes.js       # Timetable slots, conflict checks
│   │   ├── assignments.routes.js      # Assignment publishing & submissions
│   │   ├── fees.routes.js             # Fee structures, dues, receipts
│   │   ├── library.routes.js          # Book inventory, checkout, returns
│   │   ├── notifications.routes.js    # System alerts, SMS/Email dispatches
│   │   ├── reports.routes.js          # Institutional analytics & CSV/Excel exports
│   │   └── ai.routes.js               # AI Assistant, Study Planner, Risk Analytics
│   │
│   ├── controllers/                   # Request handling & HTTP response shaping
│   │   ├── auth.controller.js
│   │   ├── student.controller.js
│   │   ├── faculty.controller.js
│   │   ├── attendance.controller.js
│   │   ├── marks.controller.js
│   │   ├── timetable.controller.js
│   │   ├── fee.controller.js
│   │   ├── library.controller.js
│   │   ├── report.controller.js
│   │   └── ai.controller.js
│   │
│   ├── services/                      # Pure business logic & multi-step operations
│   │   ├── auth.service.js            # Password verification, session hydration
│   │   ├── student.service.js         # Student registration, profile updates
│   │   ├── student-import.service.js  # Excel/CSV batch streaming & validation
│   │   ├── attendance.service.js      # Roll-call processing, <75% shortage detector
│   │   ├── grading.service.js         # Grade calculation, weighted GPA/CGPA
│   │   ├── timetable.service.js       # Teacher/room collision detection
│   │   ├── fee.service.js             # Balance calculation, receipt number generator
│   │   ├── notification.service.js    # Dispatches in-app, email, and SMS alerts
│   │   ├── audit.service.js           # Writes to immutable audit_logs
│   │   │
│   │   └── ai/                        # AI Intelligence Subservices
│   │       ├── ai-gateway.service.js  # Provider router (Gemini / OpenAI / Ollama)
│   │       ├── assistant.service.js   # Context-filtered student Q&A
│   │       ├── study-planner.service.js # Dynamic schedule generation
│   │       ├── analytics.service.js   # At-risk student performance prediction
│   │       └── rag.service.js         # Document chunking & vector retrieval
│   │
│   ├── repositories/                  # Data access layer (Direct SQL / Pool)
│   │   ├── base.repository.js         # Shared query execution & transaction wrappers
│   │   ├── user.repository.js
│   │   ├── student.repository.js
│   │   ├── faculty.repository.js
│   │   ├── academic.repository.js
│   │   ├── attendance.repository.js
│   │   ├── marks.repository.js
│   │   ├── timetable.repository.js
│   │   ├── fee.repository.js
│   │   ├── library.repository.js
│   │   └── audit.repository.js
│   │
│   ├── middlewares/                   # Reusable request filters
│   │   ├── authenticate.middleware.js # Verifies req.session.user presence
│   │   ├── rbac.middleware.js         # Checks role and granular permissions
│   │   ├── scope.middleware.js        # Enforces department & student isolation
│   │   ├── validate.middleware.js     # Validates req against Zod schemas
│   │   ├── upload.middleware.js       # Multer configuration with MIME verification
│   │   ├── rate-limiter.middleware.js # Express-rate-limit instances
│   │   └── error.middleware.js        # Global error interceptor & JSON formatter
│   │
│   ├── validators/                    # Zod validation schemas
│   │   ├── auth.validator.js
│   │   ├── student.validator.js
│   │   ├── attendance.validator.js
│   │   ├── marks.validator.js
│   │   └── fee.validator.js
│   │
│   └── utils/                         # Helper utilities
│       ├── logger.js                  # Winston structured logging
│       ├── api-response.js            # Standardized JSON response envelope
│       ├── api-error.js               # Custom operational error classes
│       ├── date-utils.js              # Academic calendar date calculations
│       └── file-vault.js              # Secure storage path resolver & streamer
│
├── storage/                           # Private file vault (Outside webroot)
│   ├── documents/                     # Student ID & certificate uploads
│   ├── submissions/                   # Assignment submissions
│   ├── backups/                       # Local MySQL dump archives
│   └── rag-docs/                      # Ingested PDF syllabi & handbooks
│
├── .env.example                       # Documented environment variable template
├── package.json
└── README.md
```

---

### 3. Database Access Strategy: `mysql2/promise` with Connection Pooling

#### 3.1 Justification for `mysql2/promise` over Heavy ORMs
In higher education enterprise ERPs, database operations require explicit transparency. We reject heavy ORMs (like Prisma or TypeORM) in favor of **`mysql2/promise`** managed via a structured Repository pattern for the following architectural reasons:

1. **Deterministic Performance:** Zero abstraction overhead. Queries run at native MySQL speeds without hidden `SELECT N+1` queries or heavy runtime compilation.
2. **Native Workbench Alignment:** Database administrators can copy queries directly between the codebase and MySQL Workbench for EXPLAIN analysis and index profiling.
3. **Transaction Precision:** Complex academic operations (e.g., student enrollment creating users, students, dues, and audit entries) require explicit, fine-grained `BEGIN`, `COMMIT`, and `ROLLBACK` guarantees that must never fail silently.
4. **Lightweight Deployment Footprint:** No external C++/Rust binaries (like Prisma engine binaries) that complicate installation on offline or restricted institutional servers.

#### 3.2 Connection Pool Configuration Standard

```javascript
// src/config/database.config.js
import mysql from 'mysql2/promise';
import { env } from './env.config.js';

export const dbPool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 25,       // Scaled for concurrent institutional departmental load
  queueLimit: 0,             // Unlimited queue (requests wait rather than dropping)
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  timezone: '+05:30',        // Institutional local timezone
  charset: 'utf8mb4'
});
```

#### 3.3 Atomic Transaction Wrapper Pattern

```javascript
// src/repositories/base.repository.js
import { dbPool } from '../config/database.config.js';

export async function withTransaction(workCallback) {
  const connection = await dbPool.getConnection();
  await connection.beginTransaction();
  try {
    const result = await workCallback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release(); // Crucial: always return connection to pool
  }
}
```

---

### 4. API Design Standards & JSON Envelope

Every API response emitted by EduSphere adheres to a consistent, predictable **JSON Response Envelope**. This ensures that client-side Axios interceptors and frontend components can process responses uniformly.

#### 4.1 Success Response Envelope (`HTTP 200 / 201`)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Student attendance session recorded successfully",
  "data": {
    "sessionId": 451,
    "recordedStudentsCount": 58,
    "shortageAlerts": [
      { "studentId": 1042, "currentPercentage": 71.5 }
    ]
  },
  "meta": {
    "timestamp": "2026-11-11T18:15:30.250Z",
    "requestId": "req_88f912c4b"
  }
}
```

#### 4.2 Paginated List Response Envelope (`HTTP 200`)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Students retrieved successfully",
  "data": [ /* Array of records */ ],
  "meta": {
    "pagination": {
      "currentPage": 1,
      "pageSize": 25,
      "totalRecords": 240,
      "totalPages": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "timestamp": "2026-11-11T18:15:30.250Z"
  }
}
```

#### 4.3 Error Response Envelope (`HTTP 400 / 401 / 403 / 404 / 422 / 500`)
```json
{
  "success": false,
  "statusCode": 422,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Invalid student submission data",
    "details": [
      {
        "field": "registrationNumber",
        "issue": "Registration number must follow institutional format REG-YYYY-XXX"
      }
    ]
  },
  "meta": {
    "timestamp": "2026-11-11T18:15:30.250Z",
    "requestId": "req_88f912c4b"
  }
}
```

---

### 5. Centralized Error Handling Architecture

The backend distinguishes between **Operational Errors** (known business validation failures, unauthorized attempts, resource not found) and **Programmer / Infrastructure Errors** (syntax bugs, lost database connection).

1. **`ApiError` Base Class:** Extends native `Error` with HTTP status codes, error codes, and operational flags.
2. **Central Error Interceptor Middleware:** Catches all thrown exceptions from async route handlers. In production, it logs detailed stack traces to Winston while returning sanitized, safe error envelopes to the client (preventing database schema leakage).

```javascript
// src/middlewares/error.middleware.js
export function errorHandler(err, req, res, next) {
  const isOperational = err.isOperational || false;
  const statusCode = err.statusCode || 500;
  const message = isOperational ? err.message : 'An internal server error occurred';

  logger.error(`[${req.method} ${req.url}] ${err.message}`, {
    stack: err.stack,
    userId: req.session?.user?.id,
    ip: req.ip
  });

  res.status(statusCode).json({
    success: false,
    statusCode,
    error: {
      code: err.errorCode || 'INTERNAL_SERVER_ERROR',
      message,
      details: err.details || null
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}
```

