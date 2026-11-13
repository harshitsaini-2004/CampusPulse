const ApiError = require('../utils/apiError');
const fs = require('fs');

/**
 * Zod Validation Middleware
 * Accepts either a single Zod schema for req.body or an object { body, query, params }
 */
const validate = (schema) => (req, res, next) => {
  const reject = (error) => {
    if (req.file?.path) fs.rmSync(req.file.path, { force: true });
    return next(error);
  };
  try {
    if (schema.safeParse) {
      // Direct schema for body
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        const errors = parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        return reject(ApiError.badRequest('Invalid request input', errors));
      }
      req.body = parsed.data;
    } else {
      // Multi-target schema { body, query, params }
      if (schema.body) {
        const parsedBody = schema.body.safeParse(req.body);
        if (!parsedBody.success) {
          const errors = parsedBody.error.issues.map((i) => ({ field: `body.${i.path.join('.')}`, message: i.message }));
          return reject(ApiError.badRequest('Invalid request body', errors));
        }
        req.body = parsedBody.data;
      }
      if (schema.query) {
        const parsedQuery = schema.query.safeParse(req.query);
        if (!parsedQuery.success) {
          const errors = parsedQuery.error.issues.map((i) => ({ field: `query.${i.path.join('.')}`, message: i.message }));
          return reject(ApiError.badRequest('Invalid query parameters', errors));
        }
        req.query = parsedQuery.data;
      }
      if (schema.params) {
        const parsedParams = schema.params.safeParse(req.params);
        if (!parsedParams.success) {
          const errors = parsedParams.error.issues.map((i) => ({ field: `params.${i.path.join('.')}`, message: i.message }));
          return reject(ApiError.badRequest('Invalid URL parameters', errors));
        }
        req.params = parsedParams.data;
      }
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = validate;
