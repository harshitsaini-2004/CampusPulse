const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const getNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const query = { user: req.user._id };
  if (req.query.unread === 'true') query.isRead = false;
  const [notifications, total] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Notification.countDocuments(query),
  ]);
  return ApiResponse.success(res, 'Notifications retrieved successfully', {
    notifications,
    pagination: { total, page, pages: Math.ceil(total / limit) || 1, limit },
  });
});

const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, isRead: false });
  return ApiResponse.success(res, 'Unread notification count retrieved', { count });
});

const markNotificationRead = asyncHandler(async (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return next(ApiError.badRequest('Invalid notification ID'));
  }
  const notification = await Notification.findById(req.params.id);
  if (!notification) return next(ApiError.notFound('Notification not found'));
  if (notification.user.toString() !== req.user._id.toString()) {
    return next(ApiError.forbidden('You can only manage your own notifications'));
  }
  notification.isRead = true;
  await notification.save();
  return ApiResponse.success(res, 'Notification marked as read', { notification });
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { user: req.user._id, isRead: false },
    { isRead: true }
  );
  return ApiResponse.success(res, 'All notifications marked as read', {
    updated: result.modifiedCount,
  });
});

const deleteNotification = asyncHandler(async (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return next(ApiError.badRequest('Invalid notification ID'));
  }
  const notification = await Notification.findById(req.params.id);
  if (!notification) return next(ApiError.notFound('Notification not found'));
  if (notification.user.toString() !== req.user._id.toString()) {
    return next(ApiError.forbidden('You can only manage your own notifications'));
  }
  await notification.deleteOne();
  return ApiResponse.success(res, 'Notification deleted successfully');
});

module.exports = {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
