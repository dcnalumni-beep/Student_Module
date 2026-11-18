# EduSphere: AI-Powered Student Management System
## Document 9: Enterprise Security Architecture & Threat Mitigation

---

### 1. Security Architecture Principles

Security in **EduSphere** is designed according to the **Defense-in-Depth (DiD)** and **Principle of Least Privilege (PoLP)** paradigms. Institutional ERP systems house sensitive student demographic records, financial transactions, examination marks, and confidential employee data. A single perimeter firewall is insufficient; every application layer maintains independent security controls.

---

### 2. Comprehensive Security Controls Matrix

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             DEFENSE-IN-DEPTH MATRIX                         │
├───────────────────────┬─────────────────────────────────────────────────────┤
│ 1. Network Boundary   │ TLS 1.3 Encryption, Nginx Reverse Proxy, CORS       │
├───────────────────────┼─────────────────────────────────────────────────────┤
│ 2. Edge / Gateways    │ Helmet Security Headers, IP/User Rate Limiters      │
├───────────────────────┼─────────────────────────────────────────────────────┤
│ 3. Identity & Access  │ bcrypt (12 rounds), Session Hardening, RBAC, Scoping│
├───────────────────────┼─────────────────────────────────────────────────────┤
│ 4. Request Validation │ Zod Strict Schemas, HTML Sanitization (DOMPurify)   │
├───────────────────────┼─────────────────────────────────────────────────────┤
│ 5. Data Persistence   │ 100% Parameterized SQL (mysql2), Transaction ACID   │
├───────────────────────┼─────────────────────────────────────────────────────┤
│ 6. Storage Security   │ Non-Webroot Private Vault, Magic Byte MIME Check    │
├───────────────────────┼─────────────────────────────────────────────────────┤
│ 7. Audit & Compliance │ Immutable Append-Only Audit Logging, PII Redaction  │
└───────────────────────┴─────────────────────────────────────────────────────┘
```

---

### 3. Detailed Security Domain Specifications

#### 3.1 Password Security & Account Protection
- **Hashing Algorithm:** `bcrypt` with computational work factor of **12 salt rounds** (~250ms hashing time per credential, resisting GPU-accelerated brute force attacks).
- **Password Complexity Policy:** Minimum 8 characters, requiring at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character (`@$!%*?&`).
- **Brute-Force & Credential Stuffing Defense:**
  - Login attempts are tracked in `users.failed_login_attempts`.
  - After **5 consecutive failed attempts**, the account is locked for **15 minutes** (`users.locked_until = NOW() + INTERVAL 15 MINUTE`).
  - IP-based rate limiting via `express-rate-limit` caps login submissions to 10 requests per 15 minutes per IP address.

#### 3.2 Hardened Session Management
- **Session Transport:** Managed via `express-session` with MySQL backing (`user_sessions` table).
- **Cookie Security Attributes:**
  - `HttpOnly: true` (prevents JavaScript access; completely neutralizes XSS-based session theft).
  - `SameSite: 'strict'` (ensures the browser never transmits the session cookie during cross-site requests, providing natural CSRF mitigation).
  - `Secure: true` (enforced in production; cookie transmitted strictly over HTTPS).
  - `MaxAge: 1000 * 60 * 60 * 8` (8-hour maximum session duration matching institutional work shifts).
- **Session Fixation Prevention:** Upon successful credential validation, `req.session.regenerate()` is invoked to destroy the pre-login session ID and issue a completely new cryptographically random ID.
- **Instant Revocation Capability:** If an administrator suspends a user in the `users` table or if a device is reported stolen, the session row is deleted from `user_sessions`, instantly terminating access across all subsequent requests.

#### 3.3 Role-Based Access Control (RBAC) & Scope Enforcement
- **Multi-Level Authorization:**
  - *Level 1 (Role Check):* Validates if `user.role` is authorized to access the controller endpoint.
  - *Level 2 (Granular Permission Check):* Verifies specific operational capability (e.g., `MARKS_UPDATE`).
  - *Level 3 (Tenant / Scope Enforcement):* Verifies institutional boundaries. For example, an HOD of Civil Engineering attempting to edit a Computer Science student record is rejected with `403 Forbidden` (`departmentId` mismatch). A student attempting to view another student's marks is rejected (`studentId` mismatch).

#### 3.4 SQL Injection Prevention
- **Absolute Rule:** 100% of database interactions are executed via parameterized queries using `mysql2/promise`.
- **Placeholder Standard:** All user parameters are supplied through `?` placeholders:
  ```javascript
  // SECURE: Parameterized Query
  const [rows] = await dbPool.execute(
    'SELECT * FROM students WHERE registration_number = ? AND department_id = ?',
    [sanitizedRegNo, departmentId]
  );

  // STRICTLY FORBIDDEN: String Interpolation
  // const [rows] = await dbPool.execute(`SELECT * FROM students WHERE reg = '${sanitizedRegNo}'`);
  ```

#### 3.5 CSRF (Cross-Site Request Forgery) Mitigation
- In addition to `SameSite: 'strict'` cookie flags, state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`) require an anti-CSRF token verified in the request headers (`X-CSRF-Token`).
- For public webhook endpoints (e.g. payment gateway callbacks), requests are verified using cryptographic HMAC-SHA256 signatures rather than cookies.

#### 3.6 Secure File Upload Pipeline
Uploading student certificates, mark sheets, and assignment submissions introduces file-based execution risks. EduSphere enforces a multi-tier upload pipeline:
1. **Private Storage Outside Webroot:** Uploaded files are saved to `storage/documents/` located outside the public web server directory. They can never be executed directly by the web server.
2. **Cryptographic Filename Obfuscation:** Original filenames are discarded on disk; files are renamed using cryptographically random UUIDv4 identifiers (e.g., `d4f8a1e2-5b9c-4e8a-81a2-990a41f872b1.pdf`).
3. **Magic Byte / Content Verification:** File extensions are untrusted. The backend inspects the initial byte sequences ("magic numbers") to verify actual MIME types (e.g. `%PDF-1.` for PDF, `\xFF\xD8\xFF` for JPEG).
4. **File Size Hard Caps:** Strict limits enforced via Multer:
   - Student profile photos: Max 2 MB (JPEG/PNG only).
   - Academic documents / Certificates: Max 10 MB (PDF/JPEG only).
   - Assignment Submissions: Max 20 MB (PDF, ZIP, DOCX).
5. **Streaming Authorization:** Files are accessed exclusively via a secure streaming route (`GET /api/v1/documents/:id/stream`). The controller validates student/faculty viewing permissions before streaming the file bytes with `Content-Disposition: attachment`.

#### 3.7 API Security & HTTP Headers (Helmet)
- **Helmet Middleware Configuration:**
  - `Content-Security-Policy (CSP)`: Restricts script, style, and media sources.
  - `X-Frame-Options: DENY`: Prevents clickjacking attacks.
  - `X-Content-Type-Options: nosniff`: Prevents MIME-sniffing exploits.
  - `Strict-Transport-Security (HSTS)`: Enforces HTTPS across all subdomains.
- **CORS Whitelist:** Locked down to the exact institutional domain/subdomain; arbitrary origin access is rejected.

#### 3.8 Sensitive Student Information & Audit Logging
- **PII Isolation:** Sensitive demographic records are restricted to Super Admin, Principal, and authorized department clerks.
- **Append-Only Audit Trails:** Every write mutation (Create, Update, Delete) logs an entry to the `audit_logs` table containing:
  - User ID and active Role.
  - Specific action code (e.g. `MARKS_ALTERED`).
  - Affected entity type and ID.
  - Client IP address and User-Agent string.
  - JSON payload diff capturing old and new values.
- **DB Permission Hardening:** The application's database user is granted `SELECT`, `INSERT`, `UPDATE`, `DELETE` on operational tables, but **only `SELECT`, `INSERT` on `audit_logs`**. No application user or backend script can modify or delete existing audit log rows.

#### 3.9 Credential Hygiene & Environment Configuration
- Zero hardcoded secrets in source control.
- Configuration managed strictly through `.env` validated on startup via a strict Zod schema (`src/config/env.config.js`). If any mandatory secret (`SESSION_SECRET`, `DB_PASSWORD`, `GEMINI_API_KEY`) is missing or malformed, the Node process halts immediately with an explanatory error, preventing insecure startup.

