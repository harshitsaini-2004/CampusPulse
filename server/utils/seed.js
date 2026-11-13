const mongoose = require('mongoose');
const {
  User,
  Complaint,
  Equipment,
  Resource,
  Booking,
  Notification,
  initDefaultSLAs,
} = require('../models');
const { connectDB, disconnectDB } = require('../config/db');
const { generateQRCodeDataURL } = require('../services/qr.service');

const seedUsers = [
  {
    name: 'Campus Administrator',
    email: process.env.MAIN_ADMIN_EMAIL || 'admin@campuspulse.edu',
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
    const userMap = {};
    for (const userData of seedUsers) {
      let user = await User.findOne({ email: userData.email });
      if (!user) {
        user = new User(userData);
        await user.save();
        console.log(`[Seed] Created demo user: ${userData.email} (${userData.role})`);
      } else {
        console.log(`[Seed] User already exists: ${userData.email} (${user.role})`);
      }
      userMap[user.role] = user;
    }

    if (await Resource.countDocuments() === 0) {
      const resources = await Resource.insertMany([
        { name: 'Computer Science Lab 201', type: 'Lab', location: { building: 'Computer Science Block', floor: '2nd Floor', room: 'Lab 201' }, capacity: 60 },
        { name: 'Seminar Hall 2', type: 'Seminar Hall', location: { building: 'Main Academic Block', floor: 'Ground Floor', room: 'Seminar Hall 2' }, capacity: 180 },
        { name: 'Conference Room A', type: 'Conference Room', location: { building: 'Administration Block', floor: '1st Floor', room: 'Conference A' }, capacity: 20 },
      ]);
      await Booking.insertMany([
        { resource: resources[0]._id, user: userMap.student._id, date: new Date(Date.now() + 86400000), startTime: '10:00', endTime: '12:00', purpose: 'Project review', status: 'Approved', approvedBy: userMap.admin._id },
        { resource: resources[1]._id, user: userMap.staff._id, date: new Date(Date.now() + 172800000), startTime: '14:00', endTime: '16:00', purpose: 'Maintenance briefing', status: 'Pending' },
      ]);
      console.log('[Seed] Seeded 3 resources and 2 sample bookings');
    }

    if (await Notification.countDocuments() === 0) {
      await Notification.insertMany([
        { user: userMap.student._id, message: 'Welcome to CampusPulse notifications.', type: 'system', link: '/notifications' },
        { user: userMap.staff._id, message: 'Your assigned complaint queue is ready.', type: 'system', link: '/staff/assigned-complaints' },
      ]);
      console.log('[Seed] Seeded sample notifications');
    }

    // Seed equipment with QR codes
    const eqCount = await Equipment.countDocuments();
    if (eqCount === 0) {
      console.log('[Seed] Seeding default campus equipment with QR codes...');
      const sampleEquipment = [
        {
          name: 'Dell OptiPlex 7090 Desktop PC',
          type: 'Desktop PC',
          serialNo: 'DELL-CS-201-01',
          location: {
            building: 'Computer Science Block',
            floor: '2nd Floor',
            room: 'Lab 201',
          },
        },
        {
          name: 'Epson PowerLite 1080p Projector',
          type: 'Projector',
          serialNo: 'EPSON-PROJ-SH2',
          location: {
            building: 'Main Academic Block',
            floor: 'Ground Floor',
            room: 'Seminar Hall 2',
          },
        },
        {
          name: 'Blue Star 2-Ton Split Inverter AC',
          type: 'Air Conditioner',
          serialNo: 'AC-BS-L304',
          location: {
            building: 'Computer Science Block',
            floor: '3rd Floor',
            room: 'Lab 304',
          },
        },
        {
          name: 'Cisco Catalyst 24-Port Gigabit Switch',
          type: 'Network Switch',
          serialNo: 'CISCO-SW-RACK1',
          location: {
            building: 'Computer Science Block',
            floor: '1st Floor',
            room: 'Server Room',
          },
        },
      ];

      for (const eqData of sampleEquipment) {
        const eq = new Equipment(eqData);
        eq.qrCodeUrl = await generateQRCodeDataURL(eq);
        await eq.save();
        console.log(`[Seed] Seeded equipment: ${eq.name} (${eq.serialNo}) with QR Code`);
      }
    }

    // Upsert sample complaints if collection is empty
    const complaintCount = await Complaint.countDocuments();
    if (complaintCount === 0 && userMap.student && userMap.staff && userMap.admin) {
      console.log('[Seed] Seeding sample complaints across categories...');

      const sampleComplaints = [
        {
          title: 'AC unit in Computer Lab 3 blowing warm air',
          description: 'The split AC unit on wall B is making a loud rattling sound and not cooling the server racks.',
          category: 'Electrical',
          priority: 'High',
          status: 'In Progress',
          location: {
            building: 'Computer Science Block',
            floor: '2nd Floor',
            room: 'Lab 203',
          },
          createdBy: userMap.student._id,
          assignedTo: userMap.staff._id,
          slaDueAt: new Date(Date.now() + 36 * 60 * 60 * 1000), // 36 hours remaining
          escalationLevel: 0,
          timeline: [
            {
              status: 'Open',
              note: 'Issue reported by student Rahul Sharma',
              by: userMap.student._id,
              at: new Date(Date.now() - 12 * 60 * 60 * 1000),
            },
            {
              status: 'Assigned',
              note: 'Assigned to Priya Verma (Electrical Maintenance)',
              by: userMap.admin._id,
              at: new Date(Date.now() - 8 * 60 * 60 * 1000),
            },
            {
              status: 'In Progress',
              note: 'Technician on-site inspecting compressor gas levels and wiring',
              by: userMap.staff._id,
              at: new Date(Date.now() - 2 * 60 * 60 * 1000),
            },
          ],
        },
        {
          title: 'Hostel 2nd floor bathroom tap continuous leakage',
          description: 'Water tap near shower stall 3 has a broken washer and continuously drips, wasting campus water.',
          category: 'Plumbing',
          priority: 'Medium',
          status: 'Open',
          location: {
            building: 'Boys Hostel Block A',
            floor: '2nd Floor',
            room: 'Washroom 2B',
          },
          createdBy: userMap.student._id,
          assignedTo: null,
          slaDueAt: new Date(Date.now() + 60 * 60 * 60 * 1000), // 60 hours remaining
          escalationLevel: 0,
          timeline: [
            {
              status: 'Open',
              note: 'Complaint registered by student',
              by: userMap.student._id,
              at: new Date(Date.now() - 4 * 60 * 60 * 1000),
            },
          ],
        },
        {
          title: 'Wi-Fi Access Point offline in Central Library reading hall',
          description: 'SSID "Campus-Pulse-Guest" and "StudentNet" disappear intermittently in section C.',
          category: 'Network',
          priority: 'Critical',
          status: 'Resolved',
          location: {
            building: 'Central Library',
            floor: '1st Floor',
            room: 'Reading Hall C',
          },
          createdBy: userMap.student._id,
          assignedTo: userMap.staff._id,
          slaDueAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
          resolvedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
          rating: 5,
          feedback: 'Restored within 4 hours. Super fast resolution!',
          status: 'Closed',
          escalationLevel: 0,
          timeline: [
            {
              status: 'Open',
              note: 'Network drop reported',
              by: userMap.student._id,
              at: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
            {
              status: 'Assigned',
              note: 'Assigned to Network Technician Priya',
              by: userMap.admin._id,
              at: new Date(Date.now() - 20 * 60 * 60 * 1000),
            },
            {
              status: 'In Progress',
              note: 'Re-flashed firmware on Cisco AP-3800',
              by: userMap.staff._id,
              at: new Date(Date.now() - 10 * 60 * 60 * 1000),
            },
            {
              status: 'Resolved',
              note: 'Firmware upgraded and signal strength verified with 45 dBm SNR',
              by: userMap.staff._id,
              at: new Date(Date.now() - 6 * 60 * 60 * 1000),
            },
            {
              status: 'Closed',
              note: 'Student rated resolution 5/5 stars: "Restored within 4 hours. Super fast resolution!"',
              by: userMap.student._id,
              at: new Date(Date.now() - 2 * 60 * 60 * 1000),
            },
          ],
        },
      ];

      for (const sc of sampleComplaints) {
        const c = new Complaint(sc);
        await c.save();
      }
      console.log(`[Seed] Seeded ${sampleComplaints.length} sample complaints with timelines and SLA dates!`);
    }

    console.log('\n===============================================');
    console.log('  🎉 Demo Environment Ready for Viva:');
    console.log('  ---------------------------------------------');
    console.log('  Student: rahul.sharma@campuspulse.edu / Password123!');
    console.log('  Staff:   priya.staff@campuspulse.edu  / StaffPassword123!');
    console.log('  Admin:   admin@campuspulse.edu        / AdminPassword123!');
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
