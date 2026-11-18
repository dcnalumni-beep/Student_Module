/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Application Error Hierarchy & RFC 7807 Alignment
 */

class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message.
   * @param {number} statusCode - HTTP status code.
   * @param {string} errorCode - Machine-readable alphanumeric error code.
   * @param {any} [details=null] - Granular validation issues or context data.
   */
  constructor(message, statusCode, errorCode, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true; // Distinguishes operational errors from programmer bugs
    Error.captureStackTrace(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message = 'The request is invalid or malformed.', details = null) {
    super(message, 400, 'BAD_REQUEST', details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required or invalid session token.') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Access denied. Lacks required RBAC permission or scope.') {
    super(message, 403, 'FORBIDDEN');
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found.`, 404, 'NOT_FOUND');
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource conflict detected. Unique constraint or state clash.', details = null) {
    super(message, 409, 'CONFLICT', details);
  }
}

class ValidationError extends AppError {
  /**
   * @param {Array<{field: string, issue: string}> | Array<any>} issues
   */
  constructor(issues = []) {
    super('Submitted payload failed schema validation.', 422, 'VALIDATION_FAILED', issues);
  }
}

class InternalServerError extends AppError {
  constructor(message = 'An unexpected internal server error occurred.') {
    super(message, 500, 'INTERNAL_SERVER_ERROR');
    this.isOperational = false;
  }
}

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  InternalServerError
};

