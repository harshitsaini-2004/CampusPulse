const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../services/token.service');
const { User } = require('../models');
const env = require('../config/env');

const MAIN_ADMIN_EMAIL = env.MAIN_ADMIN_EMAIL;

const isMainAdmin = (user) =>
  user?.role === 'admin' && user.email?.toLowerCase() === MAIN_ADMIN_EMAIL;

const requireMainAdmin = (req, res, next) => {
  if (!isMainAdmin(req.user)) {
    return next(ApiError.forbidden('Only the Main Admin can manage administrative roles and accounts'));
  }
  return next();
};

/**
 * Protect middleware: Ensures the request contains a valid JWT access token
 * and that the corresponding user exists and is active.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(
      ApiError.unauthorized('Authentication required: Missing access token in Bearer header')
    );
  }

  try {
    const decoded = verifyAccessToken(token);

    // Ensure user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(
        ApiError.unauthorized('The user belonging to this token no longer exists')
      );
    }

    // Ensure account is not deactivated
    if (!user.isActive) {
      return next(
        ApiError.forbidden('Your account has been deactivated. Please contact the administrator.')
      );
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Access token has expired. Please refresh your session.'));
    }
    return next(ApiError.unauthorized('Invalid access token'));
  }
});

/**
 * RBAC Restrict middleware: Ensures the authenticated user has one of the allowed roles
 * Usage: restrictTo('admin') or restrictTo('staff', 'admin')
 */
const restrictTo = (...args) => {
  const options = args[args.length - 1];
  const roles = typeof options === 'object' && options !== null
    ? args.slice(0, -1)
    : args;

  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          options?.message ||
            `Access denied: You do not have permission to perform this action. Required role: [${roles.join(
              ', '
            )}], current role: [${req.user.role}]`
        )
      );
    }

    return next();
  };
};

module.exports = {
  protect,
  restrictTo,
  isMainAdmin,
  requireMainAdmin,
  MAIN_ADMIN_EMAIL,
};
