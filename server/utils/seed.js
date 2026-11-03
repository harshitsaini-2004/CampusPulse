const mongoose = require('mongoose');
const { User, initDefaultSLAs } = require('../models');
const { connectDB, disconnectDB } = require('../config/db');

const seedUsers = [
  {
    name: 'Campus Administrator',
    email: 'admin@campuspulse.edu',
    passwordHash: 'AdminPassword123!',
    role: 'admin',
    department: 'Campus Administration',
    phone: '9800000001',
    isActive: true,
  },
  {
    name: 'Priya Verma',
    email: 'priya.staff@campuspulse.edu',
    passwordHash: 'StaffPassword123!',
    role: 'staff',
    department: 'Electrical & Lab Maintenance',
    phone: '9800000002',
    isActive: true,
  },
  {
    name: 'Rahul Sharma',
    email: 'rahul.sharma@campuspulse.edu',
    passwordHash: 'Password123!',
    role: 'student',
    department: 'Computer Science',
    phone: '9800000003',
    isActive: true,
  },
];

const runSeed = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();

    console.log('[Seed] Initializing default SLAs...');
    await initDefaultSLAs();

    console.log('[Seed] Upserting default demo users...');
    for (const userData of seedUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`[Seed] User already exists: ${userData.email} (${existing.role})`);
      } else {
        const user = new User(userData);
        await user.save();
        console.log(`[Seed] Created demo user: ${userData.email} (${userData.role})`);
      }
    }

    console.log('\n===============================================');
    console.log('  🎉 Demo Users Ready for Viva & Evaluation:');
    console.log('  ---------------------------------------------');
    console.log('  1. Student: rahul.sharma@campuspulse.edu / Password123!');
    console.log('  2. Staff:   priya.staff@campuspulse.edu  / StaffPassword123!');
    console.log('  3. Admin:   admin@campuspulse.edu        / AdminPassword123!');
    console.log('===============================================\n');

    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error seeding database:', err);
    process.exit(1);
  }
};

if (require.main === module) {
  runSeed();
}

module.exports = runSeed;
