/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Correlation ID (X-Request-ID) Middleware
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Assigns or propagates X-Request-ID across the request lifecycle.
 */
function requestIdMiddleware(req, res, next) {
  const incomingId = req.headers['x-request-id'];
  const requestId = incomingId && typeof incomingId === 'string' && incomingId.trim()
    ? incomingId.trim()
    : `req-${uuidv4()}`;

  req.id = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}

module.exports = requestIdMiddleware;

