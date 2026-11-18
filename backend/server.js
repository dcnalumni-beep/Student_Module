/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * HTTP Server Entrypoint
 */

const path = require('path');
const dotenv = require('dotenv');

// 1. Load Environment Configuration
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config(); // fallback

const app = require('./src/app');
const logger = require('./src/config/logger');
const { pool } = require('./src/config/database');

const PORT = parseInt(process.env.APP_PORT || '5000', 10);
const HOST = process.env.APP_HOST || '0.0.0.0';

// 2. Start HTTP Server
const server = app.listen(PORT, HOST, () => {
  logger.info(`========================================================`);
  logger.info(`STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM`);
  logger.info(`Server listening on http://localhost:${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Node.js Engine: ${process.version}`);
  logger.info(`Health Endpoint: http://localhost:${PORT}/api/v1/health`);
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

