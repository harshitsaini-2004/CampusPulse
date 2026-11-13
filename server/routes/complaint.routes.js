const express = require('express');
const {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getAssignedComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  updateComplaintStatus,
  addRemark,
  rateComplaint,
} = require('../controllers/complaint.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload');
const { validateUploadedImage } = upload;
const validate = require('../middleware/validate');
const {
  createComplaintSchema,
  updateStatusSchema,
  assignComplaintSchema,
  rateComplaintSchema,
  addRemarkSchema,
  updateComplaintSchema,
} = require('../validators/complaint.validator');

const router = express.Router();

// All complaint routes require authentication
router.use(protect);

// 1. Complaint Creation (with optional photo upload)
router.post(
  '/',
  restrictTo('student', { message: 'Only students can report complaints' }),
  upload.single('image'),
  validateUploadedImage,
  validate(createComplaintSchema),
  createComplaint
);

// 2. Query routes
router.get('/', getComplaints);
router.get('/my-complaints', restrictTo('student'), getMyComplaints);
router.get(
  '/assigned-to-me',
  restrictTo('staff', 'subadmin', 'admin'),
  getAssignedComplaints
);

// 3. Detail & Lifecycle transitions
router.get('/:id', getComplaintById);

router.put(
  '/:id',
  upload.single('image'),
  validateUploadedImage,
  validate(updateComplaintSchema),
  updateComplaint
);

router.delete('/:id', deleteComplaint);

router.put(
  '/:id/assign',
  restrictTo('subadmin', 'admin'),
  validate(assignComplaintSchema),
  assignComplaint
);

router.put(
  '/:id/status',
  restrictTo('staff', 'subadmin', 'admin'),
  upload.single('image'),
  validateUploadedImage,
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
