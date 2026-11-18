/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * PM2 Enterprise Process Manager Configuration
 *
 * Manages production process lifecycle, auto-restart on memory limits,
 * cluster load-balancing for Node.js, and multi-worker execution for FastAPI.
 */

module.exports = {
  apps: [
    // -------------------------------------------------------------------------
    // 1. NODE.JS REST API GATEWAY (Cluster Mode)
    // -------------------------------------------------------------------------
    {
      name: 'studentmodule-api',
      script: './backend/src/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      listen_timeout: 10000,
      kill_timeout: 5000,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './backend/logs/pm2-api-error.log',
      out_file: './backend/logs/pm2-api-out.log',
      merge_logs: true,
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    },

    // -------------------------------------------------------------------------
    // 2. PYTHON FASTAPI AI MICROSERVICE (Uvicorn Multi-Worker)
    // -------------------------------------------------------------------------
    {
      name: 'studentmodule-ai',
      script: 'uvicorn',
      args: 'app.main:app --host 127.0.0.1 --port 8000 --workers 2',
      cwd: './ai_service',
      interpreter: 'none',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      listen_timeout: 15000,
      kill_timeout: 5000,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './backend/logs/pm2-ai-error.log',
      out_file: './backend/logs/pm2-ai-out.log',
      merge_logs: true,
      env: {
        PYTHONPATH: '.',
        APP_ENV: 'development',
        AI_PORT: 8000
      },
      env_production: {
        PYTHONPATH: '.',
        APP_ENV: 'production',
        AI_PORT: 8000
      }
    }
  ]
};

