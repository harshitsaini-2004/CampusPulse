const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required'],
      trim: true,
      index: true,
    },
    serialNo: {
      type: String,
      required: [true, 'Serial number is required'],
      unique: true,
      trim: true,
      uppercase: true,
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
    qrCodeUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Equipment = mongoose.model('Equipment', equipmentSchema);

module.exports = Equipment;

