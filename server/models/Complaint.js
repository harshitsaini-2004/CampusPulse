const mongoose = require('mongoose');

const timelineItemSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Escalated'],
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isSystem: {
      type: Boolean,
      default: false,
    },
    at: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'Electrical',
          'Plumbing',
          'Network',
          'Furniture',
          'Cleanliness',
          'Lab Equipment',
          'Other',
        ],
        message: '{VALUE} is not a valid category',
      },
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Escalated'],
      default: 'Open',
      index: true,
    },
    location: {
      building: {
        type: String,
        required: [true, 'Building name is required'],
        trim: true,
      },
      floor: {
        type: String,
        required: [true, 'Floor is required'],
        trim: true,
      },
      room: {
        type: String,
        required: [true, 'Room or area number is required'],
        trim: true,
      },
    },
    image: {
      type: String,
      default: null,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Equipment',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator user ID is required'],
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    slaDueAt: {
      type: Date,
      required: [true, 'SLA due date is required'],
      index: true,
    },
    escalationLevel: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastEscalatedAt: {
      type: Date,
      default: null,
    },
    timeline: [timelineItemSchema],
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    feedback: {
      type: String,
      trim: true,
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for fast filtering, reporting, and cron SLA escalation
complaintSchema.index({ status: 1, priority: 1 });
complaintSchema.index({ status: 1, slaDueAt: 1 });
complaintSchema.index({ 'location.building': 1, 'location.room': 1 });

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
