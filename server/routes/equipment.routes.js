const express = require('express');
const {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  getEquipmentBySerial,
  downloadEquipmentQR,
  updateEquipment,
  deleteEquipment,
} = require('../controllers/equipment.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const {
  createEquipmentSchema,
  updateEquipmentSchema,
} = require('../validators/equipment.validator');

const router = express.Router();

// All equipment routes require authentication
router.use(protect);

// 1. General Queries & Scan lookups
router.get('/', getAllEquipment);
router.get('/by-serial/:serialNo', getEquipmentBySerial);
router.get('/:id', getEquipmentById);
router.get('/:id/qr', downloadEquipmentQR);

// 2. Admin Management
router.post(
  '/',
  restrictTo('admin', 'subadmin'),
  validate(createEquipmentSchema),
  createEquipment
);

router.put(
  '/:id',
  restrictTo('admin', 'subadmin'),
  validate(updateEquipmentSchema),
  updateEquipment
);

router.delete('/:id', restrictTo('admin', 'subadmin'), deleteEquipment);

module.exports = router;
