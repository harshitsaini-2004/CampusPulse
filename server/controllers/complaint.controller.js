const { Complaint, SLAConfig, User, Equipment } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');

/**
 * Calculate SLA due date based on priority
 */
const calculateSLADueDate = async (priority) => {
  let hours = env.SLA_HOURS[priority];

  // Try finding custom hours configured in SLAConfig collection
  try {
    const config = await SLAConfig.findOne({ priority });
    if (config && config.hours) {
      hours = config.hours;
    }
  } catch (err) {
    // Fall back to env default
  }

  if (!hours) hours = 72; // default 3 days
  return new Date(Date.now() + hours * 60 * 60 * 1000);
};

/**
 * @route   POST /api/v1/complaints
 * @desc    Create a new complaint (Student)
 * @access  Protected (Student, Staff, Admin)
 */
const createComplaint = asyncHandler(async (req, res, next) => {
  let {
    title,
    description,
    category,
    priority = 'Medium',
    building,
    floor,
    room,
    location,
    equipment,
  } = req.body;

  // Handle location if passed as stringified JSON from FormData
  let parsedLocation = { building, floor, room };
  if (typeof location === 'string') {
    try {
      parsedLocation = JSON.parse(location);
    } catch (e) {
      // Keep individual building/floor/room fields
    }
  } else if (location && typeof location === 'object') {
    parsedLocation = location;
  }

  if (!parsedLocation.building || !parsedLocation.floor || !parsedLocation.room) {
    return next(
      ApiError.badRequest(
        'Location details incomplete: building, floor, and room are required'
      )
    );
  }

  // Validate equipment if provided
  let validEquipmentId = null;
  if (equipment && equipment.trim() !== '') {
    const eq = await Equipment.findById(equipment);
    if (eq) {
      validEquipmentId = eq._id;
    }
  }

  // Calculate SLA due date
  const slaDueAt = await calculateSLADueDate(priority);

  // File upload path
  const image = req.file ? `/uploads/${req.file.filename}` : null;

  // Initial timeline record
  const initialTimeline = [
    {
      status: 'Open',
      note: 'Complaint registered by student',
      by: req.user._id,
      at: new Date(),
    },
  ];

  const complaint = new Complaint({
    title,
    description,
    category,
    priority,
    status: 'Open',
    location: parsedLocation,
    image,
    equipment: validEquipmentId,
    createdBy: req.user._id,
    slaDueAt,
    escalationLevel: 0,
    timeline: initialTimeline,
  });

  await complaint.save();

  // Populate creator info
  await complaint.populate('createdBy', 'name email department');

  return ApiResponse.created(
    res,
    'Complaint submitted successfully. Track resolution status in your dashboard.',
    { complaint }
  );
});

/**
 * @route   GET /api/v1/complaints
 * @desc    Get complaints list with search, filter, sort & pagination
 * @access  Protected
 */
const getComplaints = asyncHandler(async (req, res) => {
  const {
    status,
    category,
    priority,
    building,
    search,
    assignedTo,
    createdBy,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    assignedToMe,
  } = req.query;

  const query = {};

  // Role based filtering:
  // Students only see their own complaints
  if (req.user.role === 'student') {
    query.createdBy = req.user._id;
  } else if (req.user.role === 'staff' && assignedToMe === 'true') {
    query.assignedTo = req.user._id;
  } else if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  if (createdBy && req.user.role === 'admin') {
    query.createdBy = createdBy;
  }

  if (status) query.status = status;
  if (category) query.category = category;
  if (priority) query.priority = priority;
  if (building) query['location.building'] = { $regex: building, $options: 'i' };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { 'location.room': { $regex: search, $options: 'i' } },
      { 'location.building': { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 10;
  const skip = (pageNum - 1) * limitNum;
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [complaints, total] = await Promise.all([
    Complaint.find(query)
      .populate('createdBy', 'name email department phone')
      .populate('assignedTo', 'name email department phone')
      .populate('equipment', 'name type serialNo')
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(limitNum),
    Complaint.countDocuments(query),
  ]);

  return ApiResponse.success(res, 'Complaints retrieved successfully', {
    complaints,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
    },
  });
});

/**
 * @route   GET /api/v1/complaints/my-complaints
 * @desc    Student's personal complaints
 * @access  Protected
 */
const getMyComplaints = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const [complaints, total] = await Promise.all([
    Complaint.find({ createdBy: req.user._id })
      .populate('assignedTo', 'name email department')
      .populate('equipment', 'name type serialNo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments({ createdBy: req.user._id }),
  ]);

  return ApiResponse.success(res, 'My complaints retrieved', {
    complaints,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      limit,
    },
  });
});

/**
 * @route   GET /api/v1/complaints/assigned-to-me
 * @desc    Complaints assigned to logged in staff member
 * @access  Protected (Staff, Admin)
 */
const getAssignedComplaints = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const [complaints, total] = await Promise.all([
    Complaint.find({ assignedTo: req.user._id })
      .populate('createdBy', 'name email department phone')
      .populate('equipment', 'name type serialNo')
      .sort({ slaDueAt: 1 }) // Order by SLA urgency
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments({ assignedTo: req.user._id }),
  ]);

  return ApiResponse.success(res, 'Assigned complaints queue retrieved', {
    complaints,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      limit,
    },
  });
});

/**
 * @route   GET /api/v1/complaints/:id
 * @desc    Get detailed complaint with full timeline
 * @access  Protected
 */
const getComplaintById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const complaint = await Complaint.findById(id)
    .populate('createdBy', 'name email department phone')
    .populate('assignedTo', 'name email department phone')
    .populate('equipment', 'name type serialNo location qrCodeUrl')
    .populate('timeline.by', 'name email role department');

  if (!complaint) {
    return next(ApiError.notFound('Complaint not found'));
  }

  // Student authorization check: students can only view their own issues
  if (
    req.user.role === 'student' &&
    complaint.createdBy._id.toString() !== req.user._id.toString()
  ) {
    return next(ApiError.forbidden('You are not authorized to view this complaint'));
  }

  return ApiResponse.success(res, 'Complaint details retrieved', { complaint });
});

/**
 * @route   PUT /api/v1/complaints/:id/assign
 * @desc    Admin assigns complaint to a staff member
 * @access  Protected (Admin only)
 */
const assignComplaint = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { staffId, note } = req.body;

  const [complaint, staff] = await Promise.all([
    Complaint.findById(id),
    User.findById(staffId),
  ]);

  if (!complaint) return next(ApiError.notFound('Complaint not found'));
  if (!staff) return next(ApiError.notFound('Staff user not found'));

  if (staff.role !== 'staff' && staff.role !== 'admin') {
    return next(ApiError.badRequest('Complaints can only be assigned to Staff or Admin accounts'));
  }

  complaint.assignedTo = staff._id;
  if (complaint.status === 'Open') {
    complaint.status = 'Assigned';
  }

  complaint.timeline.push({
    status: 'Assigned',
    note: note || `Assigned to ${staff.name} (${staff.department})`,
    by: req.user._id,
    at: new Date(),
  });

  await complaint.save();
  await complaint.populate([
    { path: 'assignedTo', select: 'name email department phone' },
    { path: 'timeline.by', select: 'name email role' },
  ]);

  return ApiResponse.success(res, `Complaint assigned to ${staff.name}`, { complaint });
});

/**
 * @route   PUT /api/v1/complaints/:id/status
 * @desc    Update complaint status & upload proof (Staff, Admin)
 * @access  Protected (Staff, Admin)
 */
const updateComplaintStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const complaint = await Complaint.findById(id);
  if (!complaint) return next(ApiError.notFound('Complaint not found'));

  // If new photo proof uploaded during resolution
  if (req.file) {
    complaint.image = `/uploads/${req.file.filename}`;
  }

  complaint.status = status;

  if (status === 'Resolved' && !complaint.resolvedAt) {
    complaint.resolvedAt = new Date();
  }

  const timelineNote = note
    ? `${note}${req.file ? ' (Resolution photo attached)' : ''}`
    : `Status changed to ${status}${req.file ? ' (Resolution photo attached)' : ''}`;

  complaint.timeline.push({
    status,
    note: timelineNote,
    by: req.user._id,
    at: new Date(),
  });

  await complaint.save();
  await complaint.populate('timeline.by', 'name email role');

  return ApiResponse.success(res, `Complaint status updated to ${status}`, { complaint });
});

/**
 * @route   POST /api/v1/complaints/:id/remark
 * @desc    Add a remark / note to complaint timeline without changing status
 * @access  Protected
 */
const addRemark = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { note } = req.body;

  const complaint = await Complaint.findById(id);
  if (!complaint) return next(ApiError.notFound('Complaint not found'));

  complaint.timeline.push({
    status: complaint.status,
    note,
    by: req.user._id,
    at: new Date(),
  });

  await complaint.save();
  await complaint.populate('timeline.by', 'name email role');

  return ApiResponse.success(res, 'Remark added to complaint timeline', { complaint });
});

/**
 * @route   POST /api/v1/complaints/:id/rate
 * @desc    Student rates a resolved complaint (1-5 stars & feedback)
 * @access  Protected (Student)
 */
const rateComplaint = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { rating, feedback } = req.body;

  const complaint = await Complaint.findById(id);
  if (!complaint) return next(ApiError.notFound('Complaint not found'));

  // Must be the student who created the complaint
  if (complaint.createdBy.toString() !== req.user._id.toString()) {
    return next(ApiError.forbidden('Only the student who reported this issue can submit a rating'));
  }

  // Must be in Resolved or Closed status
  if (complaint.status !== 'Resolved' && complaint.status !== 'Closed') {
    return next(
      ApiError.badRequest(
        `Cannot rate an issue with status "${complaint.status}". The issue must first be marked Resolved.`
      )
    );
  }

  complaint.rating = rating;
  complaint.feedback = feedback || '';
  complaint.status = 'Closed';

  complaint.timeline.push({
    status: 'Closed',
    note: `Student rated resolution ${rating}/5 stars. ${
      feedback ? `Feedback: "${feedback}"` : ''
    }`,
    by: req.user._id,
    at: new Date(),
  });

  await complaint.save();
  await complaint.populate('timeline.by', 'name email role');

  return ApiResponse.success(res, 'Thank you! Your rating and feedback have been recorded.', {
    complaint,
  });
});

module.exports = {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getAssignedComplaints,
  getComplaintById,
  assignComplaint,
  updateComplaintStatus,
  addRemark,
  rateComplaint,
};

