/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Zod Schema Request Validation Middleware
 */

const { ZodError } = require('zod');
const { ValidationError } = require('../utils/errors');

/**
 * Validates req.body, req.query, or req.params against a Zod schema.
 *
 * @param {import('zod').ZodSchema} schema - Zod object schema.
 * @param {'body' | 'query' | 'params'} [target='body'] - Target property to validate.
 */
function validate(schema, target = 'body') {
  return async (req, res, next) => {
    try {
      const dataToValidate = req[target];
      const parsed = await schema.parseAsync(dataToValidate);
      req[target] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          issue: issue.message,
          rule: issue.code
        }));
        return next(new ValidationError(issues));
      }
      next(error);
    }
  };
}

module.exports = validate;

