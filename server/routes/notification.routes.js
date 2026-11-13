const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const {
  notificationQuerySchema,
  notificationIdSchema,
} = require('../validators/notification.validator');
const {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require('../controllers/notification.controller');

const router = express.Router();
router.use(protect);
router.get('/', validate({ query: notificationQuerySchema }), getNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/read-all', markAllNotificationsRead);
router.put('/:id/read', validate({ params: notificationIdSchema }), markNotificationRead);
router.delete('/:id', validate({ params: notificationIdSchema }), deleteNotification);

module.exports = router;
