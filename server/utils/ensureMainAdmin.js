const { User } = require('../models');
const env = require('../config/env');

const ensureMainAdmin = async () => {
  const existingAdmin = await User.findOne({ email: env.MAIN_ADMIN_EMAIL });
  if (existingAdmin) return existingAdmin;

  const admin = await User.create({
    name: 'Campus Administrator',
    email: env.MAIN_ADMIN_EMAIL,
    passwordHash: env.MAIN_ADMIN_PASSWORD,
    role: 'admin',
    department: 'Campus Administration',
    isActive: true,
  });

  console.log(`[Setup] Created main admin account: ${admin.email}`);
  return admin;
};

module.exports = ensureMainAdmin;
