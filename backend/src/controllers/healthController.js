/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Health Check & Diagnostics Controller
 */

const { pingDatabase } = require('../config/database');

const startTime = Date.now();

/**
 * Diagnostic health check endpoint.
 * Tests DB connectivity, memory usage, uptime, and system readiness.
 */
async function checkHealth(req, res, next) {
  try {
    let dbStatus = 'UNKNOWN';
    let dbDiagnostics = null;

    try {
      dbDiagnostics = await pingDatabase();
      dbStatus = 'CONNECTED';
    } catch (dbErr) {
      dbStatus = 'DISCONNECTED';
      dbDiagnostics = {
        error: dbErr.message,
        code: dbErr.code
      };
    }

    const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
    const memoryUsage = process.memoryUsage();

    const isHealthy = dbStatus === 'CONNECTED';
    const statusCode = isHealthy ? 200 : 503;

    res.status(statusCode).json({
      success: isHealthy,
      statusCode,
      message: isHealthy
        ? 'Student Module API is healthy and operational.'
        : 'Student Module API is degraded: Database connection issue.',
      data: {
        status: isHealthy ? 'UP' : 'DEGRADED',
        service: 'student-module-backend',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
        uptimeSeconds,
        nodeVersion: process.version,
        database: {
          status: dbStatus,
          diagnostics: dbDiagnostics
        },
        memory: {
          heapUsedMB: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2),
          heapTotalMB: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2),
          rssMB: (memoryUsage.rss / 1024 / 1024).toFixed(2)
        }
      },
      meta: {
        requestId: req.id || req.headers['x-request-id'] || null,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  checkHealth
};

