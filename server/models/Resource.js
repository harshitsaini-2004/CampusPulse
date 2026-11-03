const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Resource name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: ['Lab', 'Seminar Hall', 'Projector', 'Conference Room', 'Other'],
      index: true,
    },
    location: {
      building: {
        type: String,
        required: [true, 'Building is required'],
        trim: true,
      },
      floor: {
        type: String,
        required: [true, 'Floor is required'],
        trim: true,
      },
      room: {
        type: String,
        required: [true, 'Room is required'],
        trim: true,
      },
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = Resource;

