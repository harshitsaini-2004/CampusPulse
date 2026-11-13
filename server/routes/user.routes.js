const express = require('express');
const {
  getAllUsers,
  createStaffOrAdmin,
  getUserById,
  changeUserRole,
  toggleUserStatus,
  deleteUser,
} = require('../controllers/user.controller');
const { protect, restrictTo, requireMainAdmin } = require('../middleware/auth.middleware');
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

// Main Admin mutations and read-only admin/subadmin user management
router.get('/', restrictTo('admin', 'subadmin'), getAllUsers);
router.post('/create-staff', restrictTo('admin'), validate(createStaffSchema), createStaffOrAdmin);
router.put('/:id/role', restrictTo('admin', 'subadmin'), validate(changeRoleSchema), changeUserRole);
router.put('/:id/status', restrictTo('admin'), validate(toggleStatusSchema), toggleUserStatus);
router.delete('/:id', requireMainAdmin, deleteUser);

module.exports = router;
