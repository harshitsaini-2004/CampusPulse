const ApiError = require('../utils/apiError');
const env = require('../config/env');

/**
 * Centralized Global Error Handler Middleware
 * Formats every error consistently as:
 * {
 *   success: false,
 *   message: string,
 *   errors?: array,
 *   stack?: string (in development only)
 * }
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  // If error is not an instance of ApiError, convert it
  if (!(error instanceof ApiError)) {
    if (err.name === 'MulterError') {
      error = new ApiError(
        err.code === 'LIMIT_FILE_SIZE' ? 413 : 400,
        err.code === 'LIMIT_FILE_SIZE' ? 'Image must be smaller than 5 MB' : 'Invalid upload'
      );
    }
    // 1. Mongoose Bad ObjectId (CastError)
    else if (err.name === 'CastError') {
      const message = `Invalid ${err.path}: ${err.value}`;
      error = new ApiError(400, message);
    }
    // 2. Mongoose Validation Error
    else if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors || {}).map((e) => ({
        field: e.path,
        message: e.message,
      }));
      error = new ApiError(400, 'Validation failed', errors);
    }
    // 3. Mongoose Duplicate Key Error (E11000)
    else if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      const message = `Duplicate value for '${field}'. Please provide a unique value.`;
      error = new ApiError(409, message);
    }
    // 4. JWT Errors
    else if (err.name === 'JsonWebTokenError') {
      error = ApiError.unauthorized('Invalid authorization token');
    } else if (err.name === 'TokenExpiredError') {
      error = ApiError.unauthorized('Authorization token has expired');
    }
    // 5. Zod Validation Error
    else if (err.name === 'ZodError') {
      const issues = err.issues || err.errors || [];
      const errors = issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      error = new ApiError(400, 'Invalid request input', errors);
    }
    // 6. Generic unhandled error
    else {
      const statusCode = err.statusCode || 500;
      const message = err.message || 'Internal server error';
      error = new ApiError(statusCode, message, [], err.stack);
    }
  }

  const statusCode = error.statusCode || 500;
  const response = {
    success: false,
    message: error.message || 'An unexpected error occurred',
  };

  if (error.errors && error.errors.length > 0) {
    response.errors = error.errors;
  }

  // Include stack trace only in development
  if (env.NODE_ENV === 'development') {
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = errorHandler;
