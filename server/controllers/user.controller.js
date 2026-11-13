const mongoose = require('mongoose');
const { User, Notification } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { isMainAdmin, MAIN_ADMIN_EMAIL } = require('../middleware/auth.middleware');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @route   GET /api/v1/users
 * @desc    Get all users with filtering, search, and pagination
 * @access  Protected (Admin only)
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20, isActive } = req.query;

  const query = {};

  if (role) {
    query.role = role;
  }

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (search) {
    query.$or = [
      { name: { $regex: escapeRegex(search), $options: 'i' } },
      { email: { $regex: escapeRegex(search), $options: 'i' } },
      { department: { $regex: escapeRegex(search), $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);
  const visibleUsers = req.user.role === 'subadmin'
    ? users.map((user) => {
      if (user.email?.toLowerCase() !== MAIN_ADMIN_EMAIL) return user;
      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      };
    })
    : users;

  return ApiResponse.success(res, 'Users retrieved successfully', {
    users: visibleUsers,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
    },
  });
});

/**
 * @route   POST /api/v1/users/create-staff
 * @desc    Admin creates staff or administrative user
 * @access  Protected (Admin only)
 */
const createStaffOrAdmin = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, department, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return next(ApiError.conflict('An account with this email address already exists'));
  }

  if (role === 'subadmin' && !isMainAdmin(req.user)) {
    return next(ApiError.forbidden('Only the Main Admin can create subadmin accounts'));
  }

  const newUser = new User({
    name,
    email,
    passwordHash: password,
    role: role || 'staff',
    department: department || 'General Maintenance',
    phone: phone || '',
  });

  await newUser.save();

  return ApiResponse.created(res, `${newUser.role} user created successfully`, {
    user: newUser,
  });
});

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID (Self or Admin)
 * @access  Protected
 */
const getUserById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return next(ApiError.badRequest('Invalid user ID'));
  }

  // Subadmins can view operational accounts, while all other non-admins can
  // only view their own profile.
  if (
    req.user.role !== 'admin' &&
    req.user.role !== 'subadmin' &&
    req.user._id.toString() !== id
  ) {
    return next(ApiError.forbidden('You can only view your own user profile'));
  }

  const user = await User.findById(id);
  if (!user) {
    return next(ApiError.notFound('User not found'));
  }
  if (user.email === MAIN_ADMIN_EMAIL && !isMainAdmin(req.user)) {
    return next(ApiError.forbidden('The Main Admin profile is protected'));
  }

  return ApiResponse.success(res, 'User details retrieved', { user });
});

/**
 * @route   PUT /api/v1/users/:id/role
 * @desc    Admin changes a user's role
 * @access  Protected (Admin only)
 */
const changeUserRole = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return next(ApiError.badRequest('Invalid user ID'));
  }

  const user = await User.findById(id);

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }
  if (req.user._id.toString() === id) {
    return next(ApiError.forbidden('You cannot change your own account role'));
  }
  if (user.email?.toLowerCase() === MAIN_ADMIN_EMAIL) {
    return next(ApiError.forbidden('The Main Admin account is protected'));
  }
  if (req.user.role === 'subadmin') {
    if (!['student', 'staff'].includes(user.role)) {
      return next(ApiError.forbidden('Subadmins can only manage Student and Staff accounts'));
    }
    if (!['student', 'staff'].includes(role)) {
      return next(ApiError.forbidden('Subadmins can only assign Student or Staff roles'));
    }
  } else if (
    user.role === 'admin' ||
    (!isMainAdmin(req.user) && (user.role === 'subadmin' || role === 'subadmin'))
  ) {
    return next(ApiError.forbidden('Only the Main Admin can manage Subadmin or Admin roles'));
  }

  user.role = role;
  await user.save();

  return ApiResponse.success(res, `User role changed to ${role} successfully`, { user });
});

/**
 * @route   PUT /api/v1/users/:id/status
 * @desc    Admin toggles active/deactivated status
 * @access  Protected (Admin only)
 */
const toggleUserStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return next(ApiError.badRequest('Invalid user ID'));
  }

  if (req.user.role !== 'admin') {
    return next(ApiError.forbidden('Only administrators can change user status'));
  }

  const user = await User.findById(id);

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }
  if (user.email === MAIN_ADMIN_EMAIL) {
    return next(ApiError.forbidden('The Main Admin account is protected'));
  }
  if (req.user._id.toString() === id && !isActive) {
    return next(ApiError.badRequest('Admins cannot deactivate their own account'));
  }

  user.isActive = isActive;
  await user.save();

  const action = isActive ? 'activated' : 'deactivated';
  return ApiResponse.success(res, `User account ${action} successfully`, { user });
});

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Permanently delete a user account
 * @access  Protected (Main Admin only)
 */
const deleteUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return next(ApiError.badRequest('Invalid user ID'));
  }

  if (req.user._id.toString() === id) {
    return next(ApiError.forbidden('You cannot delete your own account'));
  }

  const user = await User.findById(id);
  if (!user) {
    return next(ApiError.notFound('User not found'));
  }

  if (user.email?.toLowerCase() === MAIN_ADMIN_EMAIL) {
    return next(ApiError.forbidden('The Main Admin account is protected'));
  }

  // Complaints and bookings are retained for campus history. Their references
  // are intentionally not cascaded or reassigned when an account is removed.
  await Notification.deleteMany({ user: user._id });
  await User.deleteOne({ _id: user._id });

  return ApiResponse.success(res, 'User account deleted successfully');
});

module.exports = {
  getAllUsers,
  createStaffOrAdmin,
  getUserById,
  changeUserRole,
  toggleUserStatus,
  deleteUser,
};
