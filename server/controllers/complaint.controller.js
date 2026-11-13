const { Complaint, SLAConfig, User, Equipment } = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');
const mongoose = require('mongoose');
const escapeRegex = require('../utils/escapeRegex');
const { notify } = require('../services/notification.service');
const { removeUploadedImage } = require('../middleware/upload');

/**
 * Calculate SLA due date based on priority
 */
const calculateSLADueDate = async (priority, baseDate = new Date()) => {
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
  return new Date(new Date(baseDate).getTime() + hours * 60 * 60 * 1000);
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
    if (req.file?.path) await removeUploadedImage(req.file.path, req.file.cloudinaryPublicId);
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
  const image = req.file
    ? (req.file.cloudinaryUrl || `/uploads/${req.file.filename}`)
    : null;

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
    imagePublicId: req.file?.cloudinaryPublicId || null,
    equipment: validEquipmentId,
    createdBy: req.user._id,
    slaDueAt,
    escalationLevel: 0,
    timeline: initialTimeline,
  });

  await complaint.save();

  const admins = await User.find(
    { role: { $in: ['admin', 'subadmin'] }, isActive: true },
    '_id'
  );
  await notify(admins.map((admin) => admin._id), {
    message: `New complaint "${complaint.title}" was submitted.`,
    type: 'complaint_update',
    link: `/complaints/${complaint._id}`,
  });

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
  } else if (
    (req.user.role === 'staff' || req.user.role === 'subadmin') &&
    assignedToMe === 'true'
  ) {
    query.assignedTo = req.user._id;
  } else if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  if (createdBy && (req.user.role === 'admin' || req.user.role === 'subadmin')) {
    query.createdBy = createdBy;
  }

  if (status) query.status = status;
  if (category) query.category = category;
  if (priority) query.priority = priority;
  if (building) query['location.building'] = { $regex: escapeRegex(building), $options: 'i' };

  if (search) {
    query.$or = [
      { title: { $regex: escapeRegex(search), $options: 'i' } },
      { description: { $regex: escapeRegex(search), $options: 'i' } },
      { 'location.room': { $regex: escapeRegex(search), $options: 'i' } },
      { 'location.building': { $regex: escapeRegex(search), $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const safeSortBy = ['createdAt', 'updatedAt', 'priority', 'status', 'slaDueAt', 'title'].includes(sortBy)
    ? sortBy
    : 'createdAt';
  const skip = (pageNum - 1) * limitNum;
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [complaints, total] = await Promise.all([
    Complaint.find(query)
      .populate('createdBy', 'name email department phone')
      .populate('assignedTo', 'name email department phone')
      .populate('equipment', 'name type serialNo')
      .sort({ [safeSortBy]: sortDirection })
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
  const { status, search } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  const query = { createdBy: req.user._id };

  if (status) query.status = status;
  if (search) {
    const matchingEquipment = await Equipment.find({
      $or: [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { serialNo: { $regex: escapeRegex(search), $options: 'i' } },
      ],
    }).select('_id');

    query.$or = [
      { title: { $regex: escapeRegex(search), $options: 'i' } },
      { description: { $regex: escapeRegex(search), $options: 'i' } },
      { 'location.building': { $regex: escapeRegex(search), $options: 'i' } },
      { 'location.room': { $regex: escapeRegex(search), $options: 'i' } },
      { equipment: { $in: matchingEquipment.map((equipment) => equipment._id) } },
    ];
  }

  const [complaints, total] = await Promise.all([
    Complaint.find(query)
      .populate('assignedTo', 'name email department')
      .populate('equipment', 'name type serialNo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(query),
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

const assertComplaintId = (id, next) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    next(ApiError.badRequest('Invalid complaint ID'));
    return false;
  }
  return true;
};

const assertComplaintMutationAccess = (complaint, req, next) => {
  if (
    req.user.role !== 'student' &&
    req.user.role !== 'subadmin' &&
    req.user.role !== 'admin'
  ) {
    next(ApiError.forbidden('Only the complaint owner or an administrator can modify this complaint'));
    return false;
  }

  if (
    req.user.role === 'student' &&
    complaint.createdBy.toString() !== req.user._id.toString()
  ) {
    next(ApiError.forbidden('You are not authorized to modify this complaint'));
    return false;
  }

  if (req.user.role === 'student' && ['Resolved', 'Closed'].includes(complaint.status)) {
    next(ApiError.badRequest(`Cannot modify a complaint with status "${complaint.status}"`));
    return false;
  }

  return true;
};

/**
 * @route   PUT /api/v1/complaints/:id
 * @desc    Update editable complaint details
 * @access  Protected (Owner Student, Admin)
 */
const updateComplaint = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!assertComplaintId(id, next)) return;

  const complaint = await Complaint.findById(id);
  if (!complaint) return next(ApiError.notFound('Complaint not found'));
  if (!assertComplaintMutationAccess(complaint, req, next)) return;

  const { title, description, category, priority, building, floor, room } = req.body;
  const previousPriority = complaint.priority;
  if (title !== undefined) complaint.title = title;
  if (description !== undefined) complaint.description = description;
  if (category !== undefined) complaint.category = category;
  if (priority !== undefined) complaint.priority = priority;
  if (building !== undefined) complaint.location.building = building;
  if (floor !== undefined) complaint.location.floor = floor;
  if (room !== undefined) complaint.location.room = room;
  if (priority !== undefined && priority !== previousPriority) {
    complaint.slaDueAt = await calculateSLADueDate(priority, complaint.createdAt);
    complaint.timeline.push({
      status: complaint.status,
      note: `Priority changed from ${previousPriority} to ${priority}, SLA recalculated`,
      by: req.user._id,
    });
  }

  if (req.file) {
    await removeUploadedImage(complaint.image, complaint.imagePublicId);
    complaint.image = req.file.cloudinaryUrl || `/uploads/${req.file.filename}`;
    complaint.imagePublicId = req.file.cloudinaryPublicId || null;
  }

  complaint.timeline.push({
    status: complaint.status,
    note: `Complaint details updated by ${req.user.role}`,
    by: req.user._id,
    at: new Date(),
  });

  await complaint.save();
  await complaint.populate([
    { path: 'createdBy', select: 'name email department phone' },
    { path: 'assignedTo', select: 'name email department phone' },
    { path: 'equipment', select: 'name type serialNo' },
  ]);

  return ApiResponse.success(res, 'Complaint updated successfully', { complaint });
});

/**
 * @route   DELETE /api/v1/complaints/:id
 * @desc    Delete a complaint without touching related records
 * @access  Protected (Owner Student, Admin)
 */
const deleteComplaint = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!assertComplaintId(id, next)) return;

  const complaint = await Complaint.findById(id);
  if (!complaint) return next(ApiError.notFound('Complaint not found'));
  if (!assertComplaintMutationAccess(complaint, req, next)) return;

  await removeUploadedImage(complaint.image, complaint.imagePublicId);
  await Complaint.deleteOne({ _id: complaint._id });
  return ApiResponse.success(res, 'Complaint deleted successfully');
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

  if (staff.role !== 'staff' && staff.role !== 'subadmin' && staff.role !== 'admin') {
    return next(ApiError.badRequest('Complaints can only be assigned to Staff, Subadmin, or Admin accounts'));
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
  await notify([staff._id, complaint.createdBy], {
    message: `Complaint "${complaint.title}" was assigned to ${staff.name}.`,
    type: 'complaint_update',
    link: `/complaints/${complaint._id}`,
  });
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
  if (req.user.role === 'staff' && (!complaint.assignedTo || complaint.assignedTo.toString() !== req.user._id.toString())) {
    return next(ApiError.forbidden('Staff can only update assigned complaints'));
  }
  const transitions = {
    Open: ['Assigned', 'In Progress'],
    Assigned: ['In Progress', 'Resolved'],
    'In Progress': ['Resolved'],
    Resolved: ['In Progress', 'Closed'],
    Escalated: ['In Progress', 'Resolved'],
    Closed: [],
  };
  if (!transitions[complaint.status]?.includes(status)) {
    return next(ApiError.badRequest(`Cannot change status from "${complaint.status}" to "${status}"`));
  }
  if (req.user.role === 'staff' && ['Closed', 'Escalated'].includes(status)) {
    return next(ApiError.forbidden('Staff cannot set Closed or Escalated status'));
  }

  // If new photo proof uploaded during resolution
  if (req.file) {
    await removeUploadedImage(complaint.image, complaint.imagePublicId);
    complaint.image = req.file.cloudinaryUrl || `/uploads/${req.file.filename}`;
    complaint.imagePublicId = req.file.cloudinaryPublicId || null;
  }

  complaint.status = status;

  if (status === 'Resolved' && !complaint.resolvedAt) {
    complaint.resolvedAt = new Date();
  }
  if (status === 'In Progress') complaint.resolvedAt = null;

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
  await notify([complaint.createdBy], {
    message: `Complaint "${complaint.title}" status changed to ${status}.`,
    type: 'complaint_update',
    link: `/complaints/${complaint._id}`,
  });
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
  const canRemark =
    ['staff', 'subadmin', 'admin'].includes(req.user.role) ||
    complaint.createdBy.toString() === req.user._id.toString() ||
    complaint.assignedTo?.toString() === req.user._id.toString();
  if (!canRemark) return next(ApiError.forbidden('You are not authorized to add a remark'));

  complaint.timeline.push({
    status: complaint.status,
    note,
    by: req.user._id,
    at: new Date(),
  });

  await complaint.save();
  await notify(
    [complaint.createdBy, complaint.assignedTo].filter(
      (userId) => userId && userId.toString() !== req.user._id.toString()
    ),
    {
      message: `A new remark was added to complaint "${complaint.title}".`,
      type: 'complaint_update',
      link: `/complaints/${complaint._id}`,
    }
  );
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
  if (complaint.rating !== null && complaint.rating !== undefined) {
    return next(ApiError.conflict('This complaint has already been rated'));
  }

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
  await notify([complaint.assignedTo], {
    message: `Complaint "${complaint.title}" received a ${rating}/5 rating.`,
    type: 'complaint_update',
    link: `/complaints/${complaint._id}`,
  });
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
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  updateComplaintStatus,
  addRemark,
  rateComplaint,
};
