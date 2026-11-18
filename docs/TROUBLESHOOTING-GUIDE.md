# STUDENT MODULE — OPERATIONAL TROUBLESHOOTING GUIDE
## Diagnostics, Incident Remediation & Disaster Recovery Manual

**Project Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 20 Authoritative Master Documentation)  

---

## 1. COMMON INCIDENTS & IMMEDIATE RESOLUTIONS

### 1.1 Database Socket Error: `EACCES / Socket 10013`
- **Symptom:** Node.js backend throws `Error: connect EACCES 127.0.0.1:3306` or `Error 10013`.
- **Root Cause:** Standard Windows security sandbox blocks local TCP network sockets, or Windows Internet Connection Sharing (ICS) reserves the port.
- **Resolution:**
  1. Verify MySQL is running:
     ```powershell
     Get-Service -Name MySQL*
     ```
  2. Test connection with the local health probe:
     ```powershell
     node scripts\server_healthcheck.js
     ```

### 1.2 Port Conflicts (`EADDRINUSE`)
- **Port 3000 (Node.js API):**
  ```powershell
  # Find PID occupying port 3000
  netstat -ano | findstr :3000
  # Terminate process
  taskkill /PID <PID> /F
  ```
- **Port 8000 (Python FastAPI AI):**
  ```powershell
  netstat -ano | findstr :8000
  taskkill /PID <PID> /F
  ```

### 1.3 Account Locked Out: `403 Account is temporarily locked`
- **Symptom:** User cannot log in even with valid credentials.
- **Root Cause:** 5 consecutive failed login attempts triggered brute-force defense (`locked_until`).
- **Remediation:**
  Execute the administrative reset in MySQL:
  ```sql
  UPDATE users 
  SET failed_login_attempts = 0, locked_until = NULL 
  WHERE email = 'affected_user@institution.edu';
  ```

### 1.4 AI Microservice Error: `422 Unprocessable Entity` or `403 Forbidden`
- **Symptom:** Direct call to Python AI microservice returns 422 or 403.
- **Root Cause:** Request lacks the required `X-Internal-Service-Key` header.
- **Remediation:** Always route requests through Node.js API Gateway (`/api/v1/ai/*`), which securely injects the `INTERNAL_SERVICE_KEY`.

### 1.5 PM2 Process Crash Loops
- **Symptom:** PM2 restart counter increments continuously.
- **Investigation:**
  ```bash
  pm2 logs studentmodule-api --lines 50
  ```
- **Remediation:**
  1. Check `.env` file for missing database credentials.
  2. Verify MySQL service is active.
  3. Ensure Node.js version is $\ge 18$.

### 1.6 Nginx 502 Bad Gateway / Upstream Offline
- **Symptom:** Nginx returns `HTTP 502 Bad Gateway` when accessing `https://erp.college.edu/api/v1/*`.
- **Root Cause:** Node.js API cluster on port 3000 or FastAPI workers on port 8000 are stopped or crashed.
- **Remediation:**
  1. Inspect PM2 process health: `pm2 status`.
  2. Verify upstream listening ports: `netstat -ano | findstr :3000`.
  3. Restart upstream application cluster: `pm2 restart studentmodule-api`.

### 1.7 MySQL Database Connection Pool Exhaustion (`ER_CON_COUNT_ERROR`)
- **Symptom:** API requests hang or throw `ER_CON_COUNT_ERROR: Too many connections`.
- **Root Cause:** Unreleased connection handles or connection pool limit exceeded under concurrent load.
- **Remediation:**
  1. Ensure connection pool `connectionLimit` is sized appropriately (default: 20 connections).
  2. Audit long-running transactions: `SHOW PROCESSLIST;`.
  3. Restart backend service to recycle stale connections.


---

## 2. DISASTER RECOVERY RESTORE PROCEDURE

If database corruption occurs or a rollback is required:

### Windows Laptop
1. Stop the application services:
   ```powershell
   pm2 stop ecosystem.config.js
   ```
2. Run the automated restore script:
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\restore_database.ps1 -BackupFile "database\backups\studentmodule_db_<TIMESTAMP>.zip"
   ```
3. Restart services:
   ```powershell
   pm2 restart ecosystem.config.js
   ```

### Linux College Server
1. Stop application:
   ```bash
   pm2 stop ecosystem.config.js
   ```
2. Execute restore:
   ```bash
   bash scripts/restore_database.sh /var/backups/studentmodule/studentmodule_db_<TIMESTAMP>.sql.gz
   ```
3. Restart application:
   ```bash
   pm2 restart ecosystem.config.js
   ```

---

## 3. TELEMETRY & SYSTEM HEALTH PROBE

Run the independent multi-tier health probe anytime to verify system readiness:
```bash
node scripts/server_healthcheck.js
```
Expected output:
```json
{
  "status": "HEALTHY",
  "timestamp": "2026-11-12T15:45:00.000Z",
  "tiers": {
    "database": { "status": "UP", "latencyMs": 8, "tableCount": 42 },
    "apiGateway": { "status": "UP", "version": "1.0.0" },
    "aiMicroservice": { "status": "UP", "modelLoaded": true }
  }
}
```
