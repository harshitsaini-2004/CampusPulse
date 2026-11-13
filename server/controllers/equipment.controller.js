const { Equipment, Complaint } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  generateQRCodeDataURL,
  generateQRCodeBuffer,
  getEquipmentQRUrl,
} = require('../services/qr.service');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @route   POST /api/v1/equipment
 * @desc    Admin adds equipment & automatically generates QR code
 * @access  Protected (Admin only)
 */
const createEquipment = asyncHandler(async (req, res, next) => {
  const { name, type, serialNo, building, floor, room } = req.body;

  // Check duplicate serialNo
  const existing = await Equipment.findOne({ serialNo: serialNo.toUpperCase() });
  if (existing) {
    return next(
      ApiError.conflict(`An equipment item with Serial No. "${serialNo}" already exists`)
    );
  }

  const equipment = new Equipment({
    name,
    type,
    serialNo: serialNo.toUpperCase(),
    location: { building, floor, room },
  });

  // Generate QR Code containing pre-fill complaint URL
  const qrDataUrl = await generateQRCodeDataURL(equipment);
  equipment.qrCodeUrl = qrDataUrl;

  await equipment.save();

  return ApiResponse.created(
    res,
    `Equipment "${equipment.name}" registered and QR code generated successfully`,
    {
      equipment,
      qrTargetUrl: getEquipmentQRUrl(equipment),
    }
  );
});

/**
 * @route   GET /api/v1/equipment
 * @desc    Get equipment list with search and filters
 * @access  Protected
 */
const getAllEquipment = asyncHandler(async (req, res) => {
  const { search, type, building, page = 1, limit = 15 } = req.query;

  const query = {};

  if (type) query.type = type;
  if (building) query['location.building'] = { $regex: escapeRegex(building), $options: 'i' };

  if (search) {
    query.$or = [
      { name: { $regex: escapeRegex(search), $options: 'i' } },
      { serialNo: { $regex: escapeRegex(search), $options: 'i' } },
      { 'location.room': { $regex: escapeRegex(search), $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [equipmentList, total] = await Promise.all([
    Equipment.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Equipment.countDocuments(query),
  ]);

  return ApiResponse.success(res, 'Equipment records retrieved', {
    equipment: equipmentList,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
    },
  });
});

/**
 * @route   GET /api/v1/equipment/:id
 * @desc    Get equipment details by ID
 * @access  Protected
 */
const getEquipmentById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const equipment = await Equipment.findById(id);
  if (!equipment) {
    return next(ApiError.notFound('Equipment not found'));
  }

  // Also include count of open complaints for this equipment
  const activeComplaintsCount = await Complaint.countDocuments({
    equipment: equipment._id,
    status: { $in: ['Open', 'Assigned', 'In Progress', 'Escalated'] },
  });

  return ApiResponse.success(res, 'Equipment details retrieved', {
    equipment,
    activeComplaintsCount,
    qrTargetUrl: getEquipmentQRUrl(equipment),
  });
});

/**
 * @route   GET /api/v1/equipment/by-serial/:serialNo
 * @desc    Lookup equipment by serial number (for scanner lookup)
 * @access  Protected
 */
const getEquipmentBySerial = asyncHandler(async (req, res, next) => {
  const { serialNo } = req.params;

  const equipment = await Equipment.findOne({ serialNo: serialNo.toUpperCase() });
  if (!equipment) {
    return next(ApiError.notFound(`No equipment found with Serial No. "${serialNo}"`));
  }

  return ApiResponse.success(res, 'Equipment identified from QR scan', {
    equipment,
    qrTargetUrl: getEquipmentQRUrl(equipment),
  });
});

/**
 * @route   GET /api/v1/equipment/:id/qr
 * @desc    Download high-resolution printable PNG QR Code
 * @access  Protected
 */
const downloadEquipmentQR = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const equipment = await Equipment.findById(id);
  if (!equipment) {
    return next(ApiError.notFound('Equipment not found'));
  }

  const qrBuffer = await generateQRCodeBuffer(equipment);

  res.setHeader('Content-Type', 'image/png');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="QR-${equipment.serialNo}.png"`
  );

  return res.send(qrBuffer);
});

/**
 * @route   PUT /api/v1/equipment/:id
 * @desc    Admin updates equipment details & refreshes QR code
 * @access  Protected (Admin only)
 */
const updateEquipment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, type, serialNo, building, floor, room } = req.body;

  const equipment = await Equipment.findById(id);
  if (!equipment) {
    return next(ApiError.notFound('Equipment not found'));
  }

  if (name) equipment.name = name;
  if (type) equipment.type = type;
  if (serialNo) equipment.serialNo = serialNo.toUpperCase();

  if (building || floor || room) {
    equipment.location = {
      building: building || equipment.location.building,
      floor: floor || equipment.location.floor,
      room: room || equipment.location.room,
    };
  }

  // Refresh QR code to match updated attributes
  equipment.qrCodeUrl = await generateQRCodeDataURL(equipment);
  await equipment.save();

  return ApiResponse.success(res, 'Equipment and QR code updated successfully', {
    equipment,
  });
});

/**
 * @route   DELETE /api/v1/equipment/:id
 * @desc    Admin deletes equipment item
 * @access  Protected (Admin only)
 */
const deleteEquipment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const equipment = await Equipment.findByIdAndDelete(id);
  if (!equipment) {
    return next(ApiError.notFound('Equipment not found'));
  }

  return ApiResponse.success(res, `Equipment "${equipment.name}" deleted successfully`);
});

module.exports = {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  getEquipmentBySerial,
  downloadEquipmentQR,
  updateEquipment,
  deleteEquipment,
};
