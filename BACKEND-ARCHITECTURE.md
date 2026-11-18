# STUDENT MODULE — BACKEND ARCHITECTURE SPECIFICATION

**System Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 1 Approved Master Architecture)  
**Core Technologies:** Node.js (v20+ LTS), Express.js (v4.19+), MySQL 26.10.0 / 8.4 LTS, `mysql2/promise`, Zod, Winston, Bcrypt, JsonWebToken  

---

## 1. ARCHITECTURAL PATTERN: CONTROLLER-SERVICE-REPOSITORY (CSR)

The backend is engineered strictly around the **Controller-Service-Repository (CSR)** layered design pattern to achieve clean separation of concerns, testability, and strict encapsulation:

```mermaid
graph LR
    Client[Client Request] --> MW[Security & Validation Middleware]
    MW --> Ctrl[Controllers Layer]
    Ctrl --> Svc[Services Layer - Business Logic]
    Svc --> Repo[Repositories Layer - SQL & Storage]
    Repo --> DB[(MySQL 26.10.0 / 8.4 LTS)]
    Svc --> AI[AI Microservice Client]
```

### 1.1 Controllers Layer (`controllers/`)
- **Single Responsibility:** Handles HTTP transport mechanics exclusively.
- Parses request headers, parameters, query strings, and body.
- Invokes the appropriate Service method.
- Maps service results to standard JSON response envelopes (`200 OK`, `201 Created`, `204 No Content`).
- Never executes SQL queries or contains core institutional business rules.

---

### 1.2 Services Layer (`services/`)
- **Single Responsibility:** Implements institutional business logic and workflow orchestration.
- Enforces complex business rules (e.g., student attendance percentage thresholds, fee refund limits, grade calculation rubrics).
- Orchestrates multi-repository database transactions using the `withTransaction` pattern.
- Performs exact financial computations using `decimal.js` (never native floating-point arithmetic).
- Dispatches audit events (`auditService.logEvent(...)`) upon mutating state.
- Interacts with external services (AI Microservice, email dispatchers).

---

### 1.3 Repositories Layer (`repositories/`)
- **Single Responsibility:** Abstracted data persistence and retrieval.
- Executes parameterized SQL queries via `mysql2/promise`.
- Maps raw database result rows into domain entities.
- Isolates all database schema knowledge (column names, table joins) from the business layer.
- Accepts an optional `connection` parameter to participate in atomic multi-query transactions.

---

## 2. DATABASE CONNECTION & TRANSACTION ARCHITECTURE

### 2.1 Connection Pool Configuration (`config/database.js`)
The system manages database connections using a production-hardened `mysql2/promise` connection pool:

```javascript
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'studentmodule_user',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'studentmodule_db',
  waitForConnections: true,
  connectionLimit: 25,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  // CRITICAL: Return DECIMAL as strings to prevent IEEE 754 precision loss
  decimalNumbers: false,
  timezone: '+00:00',
  charset: 'utf8mb4'
});
```

---

### 2.2 Atomic Transaction Orchestration Helper
To eliminate orphaned database locks and connection leaks, all transactions are wrapped using a resilient higher-order function:

```javascript
/**
 * Executes a callback within a managed database transaction.
 * Automatically handles BEGIN, COMMIT, ROLLBACK, and connection release.
 *
 * @param {Function} callback - Async function receiving the active transaction connection.
 * @returns {Promise<any>} - Resolves with the callback return value.
 */
async function withTransaction(callback) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
```

---

## 3. INPUT VALIDATION & REQUEST SANITIZATION (ZOD)

Every incoming API request is validated before reaching the controller via Zod middleware (`middleware/validate.js`):

```javascript
const { z } = require('zod');

const validate = (schema) => async (req, res, next) => {
  try {
    const parsed = await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params
    });
    // Replace raw request objects with sanitized, typed data
    req.body = parsed.body;
    req.query = parsed.query;
    req.params = parsed.params;
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      next(new ValidationError(err.issues));
    } else {
      next(err);
    }
  }
};
```

---

## 4. ERROR HANDLING & EXCEPTION TAXONOMY

### 4.1 Custom Application Error Hierarchy (`utils/errors.js`)
All known operational exceptions extend a base `AppError` carrying HTTP status codes and machine-readable error codes:

```javascript
class AppError extends Error {
  constructor(message, statusCode, errorCode, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true; // Distinguishes operational vs programmer errors
    Error.captureStackTrace(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message = 'Bad Request', details = null) {
    super(message, 400, 'BAD_REQUEST', details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required.') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Access denied. Insufficient permissions.') {
    super(message, 403, 'FORBIDDEN');
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found.`, 404, 'NOT_FOUND');
  }
}

class ConflictError extends AppError {
  constructor(message = 'Conflict detected.') {
    super(message, 409, 'CONFLICT');
  }
}

class ValidationError extends AppError {
  constructor(zodIssues) {
    const formatted = zodIssues.map(issue => ({
      field: issue.path.join('.'),
      issue: issue.message
    }));
    super('Validation failed.', 422, 'VALIDATION_FAILED', formatted);
  }
}
```

---

### 4.2 Centralized Error Middleware (`middleware/errorHandler.js`)
Catches all uncaught exceptions, transforms them into RFC 7807 compliant payloads, and prevents internal stack leakages in production:

```javascript
const errorHandler = (err, req, res, next) => {
  const statusCode = err.isOperational ? err.statusCode : 500;
  const errorCode = err.isOperational ? err.errorCode : 'INTERNAL_SERVER_ERROR';
  const message = err.isOperational ? err.message : 'An unexpected internal error occurred.';

  // Log error with Winston
  logger.error({
    message: err.message,
    stack: err.stack,
    requestId: req.headers['x-request-id'],
    statusCode,
    path: req.originalUrl,
    method: req.method
  });

  res.status(statusCode).json({
    success: false,
    statusCode,
    error: {
      code: errorCode,
      message,
      details: err.details || null,
      requestId: req.headers['x-request-id'] || null,
      timestamp: new Date().toISOString(),
      path: req.originalUrl
    }
  });
};
```

---

## 5. SECURITY ARCHITECTURE & DEFENSE-IN-DEPTH

### 5.1 HTTP Header & Origin Security
- **Helmet Middleware:** Configured with strict `Content-Security-Policy`, `HSTS` (2-year preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.
- **CORS Middleware:** Strict origin whitelisting matching institutional frontend domains:
  - `origin: ['http://localhost:5173', 'https://sms.college.edu']`
  - `credentials: true`

### 5.2 Authentication & Token Lifecycles
- **Password Security:** Passwords hashed with `bcrypt` using **12 salt rounds**.
- **Access Tokens (JWT):** Signed using `RS256` or `HS256` (256-bit secret), valid for **15 minutes**.
- **Refresh Tokens (JWT):** Cryptographically strong random string stored as an HTTP-only, secure, `SameSite=Strict` cookie, valid for **7 days**. The SHA-256 hash is recorded in `user_refresh_tokens` for instant remote revocation upon logout or suspected credential compromise.
- **Account Lockout Policy:** 5 consecutive failed login attempts locks user account for 15 minutes.

### 5.3 RBAC Permission Guard Middleware
```javascript
const requirePermission = (permissionCode) => {
  return (req, res, next) => {
    if (!req.user || !req.user.permissions) {
      return next(new ForbiddenError('User session lacks permission context.'));
    }
    if (!req.user.permissions.includes(permissionCode)) {
      return next(new ForbiddenError(`Missing required permission: ${permissionCode}`));
    }
    next();
  };
};
```

---

## 6. STRUCTURED LOGGING & AUDIT LOGGING

### 6.1 Winston Structured Logger (`config/logger.js`)
- Emits structured JSON logs containing: `timestamp`, `level`, `message`, `requestId`, `userId`, `context`.
- Dual transports:
  - Console transport for local development (colorized).
  - Daily rotating file transport (`logs/application-%DATE%.log`) for production auditing with 90-day retention.

### 6.2 Morgan Request Logger
- Correlates every HTTP transaction with `req.headers['x-request-id']`.
- Logs HTTP verb, path, response status, duration in milliseconds, and client IP.

---

## 7. COMPLETE BACKEND DIRECTORY STRUCTURE

```text
backend/
├── package.json
├── server.js
├── .env.example
├── logs/
├── uploads/
│   ├── private/
│   │   ├── student_documents/
│   │   └── assignments/
│   └── public/
│       └── avatars/
└── src/
    ├── app.js
    ├── config/
    │   ├── database.js
    │   ├── logger.js
    │   ├── redis.js
    │   └── security.js
    ├── constants/
    │   ├── errorCodes.js
    │   ├── permissions.js
    │   └── roles.js
    ├── controllers/
    │   ├── academicController.js
    │   ├── aiController.js
    │   ├── assignmentController.js
    │   ├── attendanceController.js
    │   ├── authController.js
    │   ├── departmentController.js
    │   ├── examController.js
    │   ├── facultyController.js
    │   ├── feeController.js
    │   ├── libraryController.js
    │   ├── notificationController.js
    │   ├── reportController.js
    │   ├── studentController.js
    │   └── userController.js
    ├── middleware/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   ├── rateLimiter.js
    │   ├── rbac.js
    │   ├── requestId.js
    │   ├── upload.js
    │   └── validate.js
    ├── repositories/
    │   ├── academicRepository.js
    │   ├── assignmentRepository.js
    │   ├── attendanceRepository.js
    │   ├── auditRepository.js
    │   ├── departmentRepository.js
    │   ├── examRepository.js
    │   ├── facultyRepository.js
    │   ├── feeRepository.js
    │   ├── libraryRepository.js
    │   ├── notificationRepository.js
    │   ├── studentRepository.js
    │   └── userRepository.js
    ├── routes/
    │   ├── academicRoutes.js
    │   ├── aiRoutes.js
    │   ├── assignmentRoutes.js
    │   ├── attendanceRoutes.js
    │   ├── authRoutes.js
    │   ├── departmentRoutes.js
    │   ├── examRoutes.js
    │   ├── facultyRoutes.js
    │   ├── feeRoutes.js
    │   ├── index.js
    │   ├── libraryRoutes.js
    │   ├── notificationRoutes.js
    │   ├── reportRoutes.js
    │   ├── studentRoutes.js
    │   └── userRoutes.js
    ├── services/
    │   ├── academicService.js
    │   ├── aiClientService.js
    │   ├── assignmentService.js
    │   ├── attendanceService.js
    │   ├── auditService.js
    │   ├── authService.js
    │   ├── departmentService.js
    │   ├── examService.js
    │   ├── facultyService.js
    │   ├── feeLedgerService.js
    │   ├── libraryService.js
    │   ├── notificationService.js
    │   ├── reportService.js
    │   ├── studentService.js
    │   └── userService.js
    └── utils/
        ├── decimalMath.js
        ├── errors.js
        ├── tokenHelper.js
        └── validators/
```

