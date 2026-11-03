const express = require('express');
const {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getAssignedComplaints,
  getComplaintById,
  assignComplaint,
  updateComplaintStatus,
  addRemark,
  rateComplaint,
} = require('../controllers/complaint.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const {
  createComplaintSchema,
  updateStatusSchema,
  assignComplaintSchema,
  rateComplaintSchema,
  addRemarkSchema,
} = require('../validators/complaint.validator');

const router = express.Router();

// All complaint routes require authentication
router.use(protect);

// 1. Complaint Creation (with optional photo upload)
router.post(
  '/',
  upload.single('image'),
  validate(createComplaintSchema),
  createComplaint
);

// 2. Query routes
router.get('/', getComplaints);
router.get('/my-complaints', getMyComplaints);
router.get(
  '/assigned-to-me',
  restrictTo('staff', 'admin'),
  getAssignedComplaints
);

// 3. Detail & Lifecycle transitions
router.get('/:id', getComplaintById);

router.put(
  '/:id/assign',
  restrictTo('admin'),
  validate(assignComplaintSchema),
  assignComplaint
);

router.put(
  '/:id/status',
  restrictTo('staff', 'admin'),
  upload.single('image'),
  validate(updateStatusSchema),
  updateComplaintStatus
);

router.post(
  '/:id/remark',
  validate(addRemarkSchema),
  addRemark
);

router.post(
  '/:id/rate',
  validate(rateComplaintSchema),
  rateComplaint
);

module.exports = router;

