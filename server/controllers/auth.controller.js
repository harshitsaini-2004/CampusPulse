const crypto = require('crypto');
const { User } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  generateTokens,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
  verifyRefreshToken,
} = require('../services/token.service');
const { sendPasswordResetEmail } = require('../services/email.service');
const env = require('../config/env');
const { MAIN_ADMIN_EMAIL } = require('../middleware/auth.middleware');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Student self-registration
 * @access  Public
 */
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, department, phone } = req.body;

  if (email.toLowerCase() === MAIN_ADMIN_EMAIL) {
    return next(ApiError.conflict('The Main Admin email is reserved'));
  }
  if (!phone) {
    return next(ApiError.badRequest('Mobile number must contain exactly 10 digits.'));
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(ApiError.conflict('An account with this email address already exists'));
  }

  // Create new user (Role is forced to student for public registration)
  const user = new User({
    name,
    email,
    passwordHash: password, // Pre-save hook hashes this
    role: 'student',
    department: department || 'General',
    phone: phone || '',
  });

  await user.save();

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user);

  // Store refresh token on user document
  user.refreshToken = refreshToken;
  await user.save();

  // Set httpOnly cookie
  setRefreshTokenCookie(res, refreshToken);

  return ApiResponse.created(res, 'Student registration successful', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
    },
    accessToken,
  });
});

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login for all roles (student, staff, admin)
 * @access  Public
 */
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Include passwordHash in query
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    return next(ApiError.unauthorized('Invalid email or password'));
  }

  // Check if account is active
  if (!user.isActive) {
    return next(ApiError.forbidden('Your account has been deactivated. Please contact an administrator.'));
  }

  // Compare passwords
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(ApiError.unauthorized('Invalid email or password'));
  }

  // Generate fresh tokens
  const { accessToken, refreshToken } = generateTokens(user);

  // Persist refresh token
  user.refreshToken = refreshToken;
  await user.save();

  // Set httpOnly cookie
  setRefreshTokenCookie(res, refreshToken);

  return ApiResponse.success(res, 'Logged in successfully', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
    },
    accessToken,
  });
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user and invalidate refresh token
 * @access  Public (or protected)
 */
const logout = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (incomingRefreshToken) {
    try {
      const decoded = verifyRefreshToken(incomingRefreshToken);
      if (decoded?.id) {
        await User.findByIdAndUpdate(decoded.id, { $unset: { refreshToken: 1 } });
      }
    } catch (e) {
      // Ignore invalid token during logout
    }
  }

  clearRefreshTokenCookie(res);

  return ApiResponse.success(res, 'Logged out successfully', null);
});

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Rotate and issue a new access token using httpOnly refresh token
 * @access  Public
 */
const refreshAccessToken = asyncHandler(async (req, res, next) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    return next(
      ApiError.unauthorized('Refresh token missing. Please sign in again.')
    );
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (err) {
    clearRefreshTokenCookie(res);
    return next(
      ApiError.unauthorized('Refresh token is expired or invalid. Please sign in again.')
    );
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || !user.isActive) {
    clearRefreshTokenCookie(res);
    return next(
      ApiError.unauthorized('User not found or account deactivated')
    );
  }

  // Verify stored token matches for rotation / theft detection
  if (!user.refreshToken || user.refreshToken !== incomingRefreshToken) {
    clearRefreshTokenCookie(res);
    return next(
      ApiError.unauthorized('Refresh token mismatch. Please sign in again.')
    );
  }

  // Rotate tokens
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
  user.refreshToken = newRefreshToken;
  await user.save();

  setRefreshTokenCookie(res, newRefreshToken);

  return ApiResponse.success(res, 'Access token refreshed successfully', {
    accessToken,
  });
});

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get currently authenticated user profile
 * @access  Protected
 */
const getMe = asyncHandler(async (req, res) => {
  return ApiResponse.success(res, 'Current user profile retrieved', {
    user: req.user,
  });
});

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Initiate password reset via email
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    // Avoid user enumeration: return success even if user not found
    return ApiResponse.success(
      res,
      'If an account exists with this email, a password reset link has been dispatched.'
    );
  }

  // Generate reset token and set expiry
  const resetToken = user.createPasswordResetToken();
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, resetToken, user.name);
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    return next(ApiError.internal('Failed to dispatch password reset email. Please try again later.'));
  }

  // Return resetToken in development to facilitate quick testing without checking email server
  const responseData =
    env.NODE_ENV === 'development' && process.env.EXPOSE_RESET_TOKEN === 'true'
      ? { resetToken, resetUrl: `${env.CLIENT_URL}/reset-password/${resetToken}` }
      : null;

  return ApiResponse.success(
    res,
    'Password reset instructions have been sent to your email address.',
    responseData
  );
});

/**
 * @route   POST /api/v1/auth/reset-password/:token
 * @desc    Reset password using received reset token
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  // Hash the incoming plaintext token to match database
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(ApiError.badRequest('Password reset token is invalid or has expired'));
  }

  // Update password and clear reset fields
  user.passwordHash = password; // Pre-save hook will hash this
  user.refreshToken = undefined; // Pre-save hook will hash this
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  // Issue fresh tokens
  const { accessToken, refreshToken } = generateTokens(user);
  user.refreshToken = refreshToken;
  await user.save();

  setRefreshTokenCookie(res, refreshToken);

  return ApiResponse.success(res, 'Password has been reset successfully. You are now logged in.', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
    },
    accessToken,
  });
});

/**
 * @route   PUT /api/v1/auth/update-profile
 * @desc    Update self profile details (name, department, phone)
 * @access  Protected
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, department, phone } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (department) updates.department = department;
  if (phone !== undefined) updates.phone = phone;

  const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  return ApiResponse.success(res, 'Profile updated successfully', {
    user: updatedUser,
  });
});

/**
 * @route   PUT /api/v1/auth/update-password
 * @desc    Change password after verifying current password
 * @access  Protected
 */
const updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+passwordHash');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(ApiError.badRequest('Your current password is incorrect'));
  }

  user.passwordHash = newPassword;
  user.refreshToken = undefined;
  await user.save();

  return ApiResponse.success(res, 'Password changed successfully', null);
});

module.exports = {
  register,
  login,
  logout,
  refreshAccessToken,
  getMe,
  forgotPassword,
  resetPassword,
  updateProfile,
  updatePassword,
};
