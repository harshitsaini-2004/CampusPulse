const express = require('express');
const {
  getAllUsers,
  createStaffOrAdmin,
  getUserById,
  changeUserRole,
  toggleUserStatus,
} = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const {
  createStaffSchema,
  changeRoleSchema,
  toggleStatusSchema,
} = require('../validators/user.validator');

const router = express.Router();

// All user management routes require authentication
router.use(protect);

// Self or admin can view profile
router.get('/:id', getUserById);

// Admin-only management routes
router.get('/', restrictTo('admin'), getAllUsers);
router.post('/create-staff', restrictTo('admin'), validate(createStaffSchema), createStaffOrAdmin);
router.put('/:id/role', restrictTo('admin'), validate(changeRoleSchema), changeUserRole);
router.put('/:id/status', restrictTo('admin'), validate(toggleStatusSchema), toggleUserStatus);

module.exports = router;

