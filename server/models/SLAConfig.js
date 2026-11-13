const mongoose = require('mongoose');

const slaConfigSchema = new mongoose.Schema(
  {
    priority: {
      type: String,
      required: [true, 'Priority level is required'],
      unique: true,
      enum: ['Critical', 'High', 'Medium', 'Low'],
      index: true,
    },
    hours: {
      type: Number,
      required: [true, 'SLA hours are required'],
      min: [1, 'SLA duration must be at least 1 hour'],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const SLAConfig = mongoose.model('SLAConfig', slaConfigSchema);

module.exports = SLAConfig;
