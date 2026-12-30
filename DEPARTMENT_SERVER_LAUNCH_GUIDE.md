# DCN Department Server Launch Guide (Portable — Windows)

**Institution:** PSG Polytechnic College, Coimbatore  
**Department:** Computer Networking (DCN)  
**Architecture:** Single-port Node.js / Express + pre-built React SPA (`frontend/dist`) + Local MySQL 8+  
**Privacy:** Zero third-party cloud exposure. All 52 student records, encrypted IDs, and 150 private photos stay strictly on the department LAN.

---

## What You Need on Your Pendrive (`DCN_SERVER_TRANSFER_KIT\`)

1. `DCN_Portal\` — complete app (`backend/`, pre-built `frontend/dist/`, `database/`, `scripts/`, `backend/private_storage/student_photos/` with `150` photos).
2. `db_backup\` — verified backup `studentmodule_db_20261227_005847.sql.zip` + `.sha256` sidecar (`72` tables, `52` genuine Year 3 records).
3. Your laptop's `.env` file (**must keep the exact same `DCN_PII_ENCRYPTION_KEY`** so encrypted Aadhaar/bank/IFSC columns remain readable!).

> **USB Safety Rule:** Keep the pendrive physically secure. After copying `.env` and `db_backup\` to the department server, delete stray copies from temporary folders and never upload `.env`, photos, or SQL dumps to GitHub or Google Drive.

---

## Tomorrow's One-Time Setup on the Windows Department Server (~15 Minutes)

### Step 1 — Install Prerequisites (only if missing)
- **Node.js LTS** (`v20+` or `v24+`): https://nodejs.org
- **MySQL 8.0+ / 8.4 LTS** (running as a Windows service on `127.0.0.1:3306`).

### Step 2 — Copy the Folder
Copy `DCN_Portal\` from the pendrive to a permanent path (e.g., `C:\DCN_Portal\`). Do **not** run from Desktop, Downloads, or directly from the pendrive.

### Step 3 — Create Database & App User in MySQL
Open **MySQL Command Line Client** (or MySQL Workbench) as `root` and run (replace `<STRONG_APP_PASSWORD>` with a new strong password):

```sql
CREATE DATABASE IF NOT EXISTS studentmodule_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'studentmodule_app'@'127.0.0.1' IDENTIFIED BY '<STRONG_APP_PASSWORD>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, TRIGGER ON studentmodule_db.* TO 'studentmodule_app'@'127.0.0.1';
FLUSH PRIVILEGES;
```

### Step 4 — Place `.env` inside `C:\DCN_Portal\.env`
Copy your `.env` file to `C:\DCN_Portal\.env` and verify/update these lines:

```env
NODE_ENV=production
APP_HOST=0.0.0.0
APP_PORT=3000
SERVE_FRONTEND=true
# Set false ONLY on internal college LAN HTTP (keep true if you add HTTPS reverse proxy later)
COOKIE_SECURE=false
ENABLE_LEGACY_ERP_ROUTES=false
VITE_ENABLE_DEMO_MODE=false
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=studentmodule_db
DB_USER=studentmodule_app
DB_PASSWORD=<STRONG_APP_PASSWORD>
# Keep EXACT SAME values copied from your laptop (do NOT regenerate!):
JWT_ACCESS_SECRET=<same>
JWT_REFRESH_SECRET=<same>
DCN_PII_ENCRYPTION_KEY=<same>
# Replace <SERVER_LAN_IP> with the output of `ipconfig` (IPv4 Address)
CORS_ORIGIN=http://<SERVER_LAN_IP>:3000,http://localhost:3000
```

### Step 5 — Restore the Verified Database Backup (Once)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\restore_database.ps1 `
  -BackupFile D:\db_backup\studentmodule_db_20261227_005847.sql.zip `
  -DbUser root -PromptPassword -MinExpectedTables 72
```
*(Type `RESTORE studentmodule_db` when prompted.)*

### Step 6 — Run Setup, Start & Verify
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\setup_server.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\start_server.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\check_server_health.ps1
```
All checks must show `[PASS]` (`72` tables, `52` active students, `28/28` encrypted fields OK, `150` private photos, HTTP `200`, unauth `401`, legacy `403`).

### Step 7 — Allow **LAN-Only** Access (Administrator PowerShell)
```powershell
New-NetFirewallRule -DisplayName "DCN Student Portal (LAN TCP 3000)" `
  -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow `
  -Profile Private -RemoteAddress LocalSubnet
```
*(Restricts access strictly to the internal DCN LAN subnet — never exposed to the public internet.)*

### Step 8 — Test from a Second PC on the DCN LAN
1. Open `http://<SERVER_LAN_IP>:3000` in Chrome/Edge.
2. Sign in as `admin@institution.edu`.
3. Refresh (`F5`) on `/students` — session stays logged in, all **51 student thumbnails load**, Aadhaar/bank stay masked.
4. Change `admin@institution.edu`'s password using:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\reset_admin_password.ps1 -Email admin@institution.edu
   ```
5. Create separate **HOD**, **Tutor**, and **Faculty** accounts in **Settings → User Accounts → Add User Account** (never share the Admin password!).

---

## Daily Operations

- **Start server:** `powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\start_server.ps1`
- **Stop server:** `powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\stop_server.ps1`
- **Health check:** `powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\check_server_health.ps1`
- **Backup DB:** `powershell -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\backup_database.ps1 -DbUser root -PromptPassword -MinExpectedTables 72 -SkipPrune`
- **Auto-start on boot (optional):** Create a Windows Task Scheduler task triggered *At startup* running `powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\DCN_Portal\scripts\start_server.ps1`.
- **Nightly backups (recommended):** Schedule `backup_database.ps1` daily to a second drive / external backup location and keep a separate offline copy of `.env`.

---

## Security Lockdowns on the Server PC

1. Restrict Windows folder permissions on `C:\DCN_Portal\.env` and `C:\DCN_Portal\backend\private_storage\` strictly to the server Administrator account.
2. Keep `NODE_ENV=production`, `ENABLE_LEGACY_ERP_ROUTES=false`, `VITE_ENABLE_DEMO_MODE=false`, and leave `BOOTSTRAP_SETUP_KEY` unset.
3. Portal RBAC blocks Faculty from Admin/HOD/Tutor/Ward Meetings/CSV Export/Photos/Reveals (`403`) and blocks Students from all staff portals and other students' profiles (`403`).
4. When your IT team provides an internal SSL certificate or Nginx/IIS HTTPS reverse proxy later, flip `COOKIE_SECURE=true` and `TRUST_PROXY=true` in `.env` and restart.
