const User = require('./User');
const Complaint = require('./Complaint');
const Equipment = require('./Equipment');
const Resource = require('./Resource');
const Booking = require('./Booking');
const Notification = require('./Notification');
const SLAConfig = require('./SLAConfig');
const env = require('../config/env');

/**
 * Ensures default SLA configurations exist in the database
 */
const initDefaultSLAs = async () => {
  const defaults = [
    { priority: 'Critical', hours: env.SLA_HOURS.Critical },
    { priority: 'High', hours: env.SLA_HOURS.High },
    { priority: 'Medium', hours: env.SLA_HOURS.Medium },
    { priority: 'Low', hours: env.SLA_HOURS.Low },
  ];

  for (const item of defaults) {
    await SLAConfig.findOneAndUpdate(
      { priority: item.priority },
      { $setOnInsert: item },
      { upsert: true, new: true }
    );
  }
};

module.exports = {
  User,
  Complaint,
  Equipment,
  Resource,
  Booking,
  Notification,
  SLAConfig,
  initDefaultSLAs,
};

