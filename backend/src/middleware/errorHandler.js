/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Centralized Global Error Handler Middleware (RFC 7807 Aligned)
 */

const logger = require('../config/logger');
const { AppError } = require('../utils/errors');

/**
 * Express error handling middleware.
 */
function errorHandler(err, req, res, next) {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : (err.status || 500);
  const errorCode = isAppError ? err.errorCode : 'INTERNAL_SERVER_ERROR';
  const message = isAppError
    ? err.message
    : (process.env.NODE_ENV === 'production'
        ? 'An unexpected internal error occurred.'
        : err.message || 'Internal Server Error');

  const requestId = req.id || req.headers['x-request-id'] || null;

  // Log non-operational (500) errors with full stack trace; log operational errors as warnings/info
  if (statusCode >= 500) {
    logger.error({
      message: err.message,
      stack: err.stack,
      requestId,
      statusCode,
      path: req.originalUrl,
      method: req.method
    });
  } else {
    logger.warn({
      message: err.message,
      errorCode,
      details: err.details,
      requestId,
      statusCode,
      path: req.originalUrl,
      method: req.method
    });
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    error: {
      code: errorCode,
      message,
      details: err.details || null,
      requestId,
      timestamp: new Date().toISOString(),
      path: req.originalUrl
    }
  });
}

module.exports = errorHandler;

