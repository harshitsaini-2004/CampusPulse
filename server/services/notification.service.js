const Notification = require('../models/Notification');

let notificationEmitter = null;

const setNotificationEmitter = (emitter) => {
  notificationEmitter = emitter;
};

const notify = async (userIds, { message, type = 'system', link = '' }) => {
  try {
    const ids = [...new Set((Array.isArray(userIds) ? userIds : [userIds])
      .filter(Boolean)
      .map((id) => String(id)))];
    if (ids.length === 0) return [];

    const notifications = await Notification.insertMany(
      ids.map((user) => ({ user, message, type, link })),
      { ordered: false }
    );
    if (notificationEmitter) {
      notifications.forEach((notification) => {
        notificationEmitter(String(notification.user), notification);
      });
    }
    return notifications;
  } catch (error) {
    console.error('[Notification] Failed to create notification:', error.message);
    return [];
  }
};

module.exports = { notify, setNotificationEmitter };
