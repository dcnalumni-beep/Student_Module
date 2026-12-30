# DEPLOYMENT GUIDE — DCN Department Management System

## 1. Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+ (for live database mode)
- Existing `.env` configured locally (never commit `.env` or secrets to Git)

## 2. Database Setup (Requires Explicit Approval Before Running SQL)
1. Take a backup first (`scripts/backup_database.ps1`).
2. Ensure existing migrations `001` through `013` are applied in order.
3. **After approval**, review and apply [`database/migrations/014_dcn_department_system.sql`](database/migrations/014_dcn_department_system.sql).
4. Verify table presence via `GET /api/v1/dcn/status` (`migration014Applied: true`).

## 3. Running Backend & Frontend
```powershell
# Backend API (port 3000)
cd d:\STUDENT_MODULE\backend
npm install
npm start

# Frontend Production Build (output: frontend/dist)
cd d:\STUDENT_MODULE\frontend
npm install
npm run build
```

## 4. Production Serving & Security Checklist
- Serve `frontend/dist` behind HTTPS (e.g., `nginx/studentmodule.conf`).
- Proxy `/api/*` to the Node.js backend (`127.0.0.1:3000`).
- Confirm `CORS_ORIGIN` contains only the approved production domain.
- Replace all `DEMO DATA` accounts with strong hashed passwords and disable demo role-switcher previews before production launch.
- Confirm all 14 items in **Settings → Configurable Policies** with the HOD before entering official records.
