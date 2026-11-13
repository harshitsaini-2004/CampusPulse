const { connectDB, disconnectDB } = require('../config/db');
const { Complaint, User } = require('../models');

const nonStudentRoles = ['staff', 'subadmin', 'admin'];
const shouldDelete = process.argv.includes('--delete');

const run = async () => {
  await connectDB();

  const complaints = await Complaint.aggregate([
    {
      $lookup: {
        from: User.collection.name,
        localField: 'createdBy',
        foreignField: '_id',
        as: 'creator',
      },
    },
    { $unwind: '$creator' },
    { $match: { 'creator.role': { $in: nonStudentRoles } } },
    {
      $project: {
        _id: 1,
        title: 1,
        createdAt: 1,
        createdBy: '$creator.email',
        creatorRole: '$creator.role',
      },
    },
    { $sort: { createdAt: -1 } },
  ]);

  console.log(JSON.stringify(complaints, null, 2));
  if (shouldDelete && complaints.length > 0) {
    const result = await Complaint.deleteMany({
      _id: { $in: complaints.map(({ _id }) => _id) },
    });
    console.log(`Deleted ${result.deletedCount} non-student complaint(s).`);
  } else if (!shouldDelete) {
    console.log('Dry run only. Re-run with --delete to remove these complaints.');
  }
};

run()
  .catch((error) => {
    console.error('[Cleanup] Failed:', error);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
