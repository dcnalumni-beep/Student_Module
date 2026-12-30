/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * HTTP Server Entrypoint
 */

const os = require('os');
const path = require('path');
const dotenv = require('dotenv');

// 1. Load Environment Configuration
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config(); // fallback

const app = require('./src/app');
const logger = require('./src/config/logger');
const { pool } = require('./src/config/database');
const { getConfiguredKey } = require('./src/utils/dcnEncryption');
const { validateAuthSecrets } = require('./src/utils/security');

// 1b. Validate Authentication Secrets (Never logs secret values!)
try {
  const authStatus = validateAuthSecrets();
  if (authStatus.persistentAccessSecret && authStatus.persistentRefreshSecret) {
    logger.info('Authentication JWT secrets validated from environment.');
  } else {
    logger.warn('JWT_ACCESS_SECRET / JWT_REFRESH_SECRET not set — using ephemeral CSPRNG dev secrets (sessions reset on restart).');
  }
  if (!authStatus.bootstrapKeyConfigured) {
    logger.warn('BOOTSTRAP_SETUP_KEY not set — /api/v1/auth/bootstrap-setup is disabled.');
  }
} catch (err) {
  logger.error(`FATAL: ${err.message}`);
  process.exit(1);
}

// 1c. Validate Encryption Key Configuration (Never logs key value!)
try {
  getConfiguredKey();
  logger.info('DCN PII encryption key (AES-256-GCM) validated (32 bytes loaded).');
} catch (err) {
  if (process.env.NODE_ENV === 'production') {
    logger.error(`FATAL: ${err.message}`);
    process.exit(1);
  }
  logger.warn(`DCN PII encryption key warning (dev mode): ${err.message}`);
}

const PORT = parseInt(process.env.APP_PORT || '5000', 10);
const HOST = process.env.APP_HOST || '0.0.0.0';

// 2. Start HTTP Server
function getLanAddresses() {
  const ips = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    }
  }
  return ips;
}

const server = app.listen(PORT, HOST, () => {
  const lanIps = getLanAddresses();
  logger.info(`========================================================`);
  logger.info(`DCN DEPARTMENT MANAGEMENT SYSTEM — PSG PTC`);
  logger.info(`Local URL   : http://localhost:${PORT}`);
  if (HOST === '0.0.0.0' && lanIps.length) {
    lanIps.forEach((ip) => logger.info(`LAN URL     : http://${ip}:${PORT}`));
  }
  logger.info(`Environment : ${process.env.NODE_ENV || 'development'}`);
  if (process.env.NODE_ENV === 'production' && String(process.env.COOKIE_SECURE || '').toLowerCase() === 'false') {
    logger.warn('COOKIE_SECURE=false — Use ONLY on trusted internal college LAN HTTP (enable HTTPS reverse proxy when available).');
  }
  logger.info(`Node Engine : ${process.version}`);
  logger.info(`Health API  : http://localhost:${PORT}/api/v1/health`);
  logger.info(`========================================================`);
});

// 3. Graceful Shutdown Management
async function gracefulShutdown(signal) {
  logger.info(`Received ${signal}. Initiating graceful termination...`);
  server.close(async () => {
    logger.info('HTTP server closed.');
    try {
      await pool.end();
      logger.info('MySQL connection pool closed.');
      process.exit(0);
    } catch (err) {
      logger.error('Error during database pool teardown:', err);
      process.exit(1);
    }
  });

  // Force shutdown after 10s timeout
  setTimeout(() => {
    logger.error('Graceful shutdown timeout exceeded. Forcing termination.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

module.exports = server;

