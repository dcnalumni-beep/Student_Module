# EduSphere: AI-Powered Student Management System
## Document 10: Deployment Architecture & Infrastructure Operations

---

### 1. Multi-Environment Infrastructure Strategy

EduSphere is engineered for two primary operational environments:
1. **Local Development Environment:** Optimized for developer velocity, hot-reloading, interactive debugging, and local schema experimentation on a Windows workstation.
2. **Production Institutional Environment:** Hardened for 24/7 reliability, automated process supervision, encrypted internal/external networking, automated database backups, and institutional server hosting.

---

### 2. Environment Topology Comparison

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          LOCAL DEVELOPMENT (Windows)                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Browser ──► Vite Dev Server (Port 5173, HMR)                               │
│                   │ (Proxy /api)                                            │
│                   ▼                                                         │
│             Node.js Backend (Port 5000, nodemon)                            │
│                   │ (mysql2 pool)                                           │
│                   ▼                                                         │
│             MySQL Community Server (Port 3306, Workbench)                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                     PRODUCTION INSTITUTIONAL SERVER (Linux / Windows)        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Campus Users (LAN / WiFi / Remote via SSL Tunnel)                          │
│                   │                                                         │
│                   ▼ (Port 80/443 HTTPS)                                     │
│  [ Nginx Reverse Proxy / SSL Termination / Static Bundle Caching ]          │
│         │                                        │                          │
│         │ (Serve Static Assets)                  │ (Proxy /api/* to :5000)  │
│         ▼                                        ▼                          │
│  [ React Dist Files ]                     [ Node.js Cluster via PM2 ]       │
│  (/var/www/edusphere/dist)                (Instances: 4 Worker Threads)     │
│                                                  │                          │
│                                                  ▼ (Internal Socket / 3306) │
│                                           [ MySQL Community Server ]        │
│                                           - InnoDB Buffer Pool: 8GB         │
│                                           - Max Connections: 150            │
│                                           - Automated Daily Dump Cron       │
│                                                  │                          │
│                                                  ▼                          │
│                                           [ Institutional NAS / Backup ]    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 3. Detailed Environment Specifications

#### 3.1 Local Development Environment (Windows Machine)
- **Host OS:** Windows 10 / 11 Professional.
- **Node.js Runtime:** v20.x+ LTS (managed via `fnm` or standard installer).
- **Database:** Local MySQL Community Server 26.10.x running on port `3306`.
- **Database Administration:** MySQL Workbench 26.10.x connected via `localhost:3306` with user `root` or dedicated `edusphere_dev`.
- **Frontend Server:** Vite development server running on `http://localhost:5173` with Hot Module Replacement (HMR) and HTTP proxy forwarding `/api` requests to backend port `5000`.
- **Backend Server:** Express application executed via `nodemon` with automatic restarts on code file changes.
- **Storage Vault:** Local workspace path `storage/documents` and `storage/submissions`.

#### 3.2 Production Institutional Environment (College Department Server)
- **Target Server:** Institutional Rack/Tower Server (Minimum specs: 8 vCPUs, 16 GB RAM, 500 GB NVMe SSD storage).
- **Operating System:** Ubuntu Server 24.04 LTS (or Windows Server 2022 if college IT mandates Windows Active Directory integration).
- **Web Server & Reverse Proxy:** **Nginx** (configured with HTTP/2, TLS 1.3 certificates, Brotli/Gzip compression, and buffer limits).
- **Node.js Process Manager:** **PM2** running in Cluster Mode (spawning 1 worker per CPU core with automatic resurrection upon unhandled crashes).
- **Production MySQL Instance:**
  - Dedicated service account (`edusphere_app`) with restricted privileges (strictly no `GRANT`, `DROP`, or `SUPER` privileges).
  - InnoDB Buffer Pool tuned to 60-70% of available server RAM for rapid in-memory index queries.
- **Network Boundaries & Access Routing:**
  - **Internal Campus Access:** Direct access over Campus LAN / WiFi via internal institutional DNS (`edusphere.college.edu` -> `192.168.1.50`).
  - **Remote Faculty & Student Access:** Secured either via Institutional VPN or an outbound **Cloudflare Zero Trust Tunnel** (eliminating the need to expose open public router ports directly into the college network).

---

### 4. Database Backup, Disaster Recovery & High Availability

Academic data loss is catastrophic for an educational institution. The production environment enforces a three-tiered backup protocol:

#### 4.1 Automated Daily Full Logical Backups
- Executed nightly at 02:00 AM via an automated cron job executing `mysqldump` with transactional consistency:
  ```bash
  mysqldump --user=backup_user --password=*** --single-transaction --quick \
    --routines --triggers --events edusphere_db | gzip > /backups/edusphere_$(date +\%F_%H%M).sql.gz
  ```
- Backups older than 30 days are automatically pruned from the local server.

#### 4.2 Offsite Backup Replication
- Every morning at 04:00 AM, the generated compressed backup archive is mirrored to a secondary institutional Network-Attached Storage (NAS) or an encrypted external cloud storage bucket using `rsync` or `rclone`.

#### 4.3 Disaster Recovery Restoration Runbook
In the event of hardware failure or catastrophic database corruption:
1. Provision fresh MySQL Community Server instance with identical `utf8mb4` character set settings.
2. Re-create the empty database: `CREATE DATABASE edusphere_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
3. Restore from the most recent compressed archive:
   ```bash
   gunzip < /backups/edusphere_2026-11-10_0200.sql.gz | mysql -u root -p edusphere_db
   ```
4. Verify table integrity, row counts, and check latest timestamp in `audit_logs`.
5. Point PM2 application backend to restored instance and restart services: `pm2 reload edusphere-api`.

---

### 5. Step-by-Step Migration Runbook (Windows Dev to College Server)

When moving the application from the local Windows development machine to the institutional production server, execute the following standardized deployment sequence:

#### Step 1: Institutional Server Baseline Provisioning
- Install Node.js v20 LTS, Git, Nginx, and MySQL Community Server on the server.
- Configure institutional firewall to permit ports `80`, `443` (HTTP/HTTPS) and `22` (SSH). Block port `3306` from public access (bind MySQL strictly to `127.0.0.1`).

#### Step 2: Database Initialization & Migration
- Export schema definitions and initial seed tables (roles, permissions, administrative superuser) from MySQL Workbench.
- Execute the SQL migration script on the production MySQL server:
  ```bash
  mysql -u root -p edusphere_db < migrations/001_initial_schema.sql
  mysql -u root -p edusphere_db < migrations/002_initial_roles_permissions.sql
  ```
- Provision a dedicated application MySQL user:
  ```sql
  CREATE USER 'edusphere_app'@'localhost' IDENTIFIED BY 'Hardened_Institutional_Password_2026!';
  GRANT SELECT, INSERT, UPDATE, DELETE ON edusphere_db.* TO 'edusphere_app'@'localhost';
  FLUSH PRIVILEGES;
  ```

#### Step 3: Backend Deployment & Process Supervision
- Clone the repository into `/var/www/edusphere/backend`.
- Create production `.env` containing production database credentials, institutional SMTP settings, session secrets, and AI provider API keys.
- Install production dependencies: `npm ci --omit=dev`.
- Initialize PM2 process supervisor:
  ```bash
  pm2 start src/server.js --name "edusphere-backend" -i max --env production
  pm2 save
  pm2 startup
  ```

#### Step 4: Frontend Compilation & Web Server Configuration
- On the build machine (or server), run `npm run build` inside `frontend/` to produce the optimized static distribution folder (`dist/`).
- Copy `dist/` to `/var/www/edusphere/frontend/dist`.
- Configure Nginx virtual host (`/etc/nginx/sites-available/edusphere`):
  ```nginx
  server {
      listen 80;
      server_name edusphere.college.edu;
      return 301 https://$host$request_uri;
  }

  server {
      listen 443 ssl http2;
      server_name edusphere.college.edu;

      ssl_certificate /etc/ssl/certs/edusphere.crt;
      ssl_certificate_key /etc/ssl/private/edusphere.key;

      root /var/www/edusphere/frontend/dist;
      index index.html;

      # Serve Static Frontend Single Page App
      location / {
          try_files $uri $uri/ /index.html;
      }

      # Reverse Proxy API Requests to Express Backend
      location /api/ {
          proxy_pass http://127.0.0.1:5000;
          proxy_http_version 1.1;
          proxy_set_header Upgrade $http_upgrade;
          proxy_set_header Connection 'upgrade';
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
          proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
          proxy_set_header X-Forwarded-Proto $scheme;
          proxy_cache_bypass $http_upgrade;
      }

      # Restrict direct access to sensitive file uploads
      location /storage/ {
          deny all;
      }
  }
  ```
- Test and reload Nginx: `nginx -t && systemctl reload nginx`.
- Verify connectivity, login workflows, and session persistence.

