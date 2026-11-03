const { User } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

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
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);

  return ApiResponse.success(res, 'Users retrieved successfully', {
    users,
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

  // Non-admins can only view their own profile
  if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
    return next(ApiError.forbidden('You can only view your own user profile'));
  }

  const user = await User.findById(id);
  if (!user) {
    return next(ApiError.notFound('User not found'));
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

  if (req.user._id.toString() === id && role !== 'admin') {
    return next(ApiError.badRequest('Admins cannot demote their own account'));
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  );

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }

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

  if (req.user._id.toString() === id && !isActive) {
    return next(ApiError.badRequest('Admins cannot deactivate their own account'));
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  );

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }

  const action = isActive ? 'activated' : 'deactivated';
  return ApiResponse.success(res, `User account ${action} successfully`, { user });
});

module.exports = {
  getAllUsers,
  createStaffOrAdmin,
  getUserById,
  changeUserRole,
  toggleUserStatus,
};

