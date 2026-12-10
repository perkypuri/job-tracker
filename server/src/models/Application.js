const mongoose = require('mongoose');

// Frozen so the list can't be changed by accident elsewhere in the code
const STATUSES = Object.freeze(['Applied', 'Interview', 'Offer', 'Rejected']);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company name too long'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role too long'],
    },
    status: {
      type: String,
      required: [true, 'Status is required'], // blocks explicit null
      enum: { values: STATUSES, message: '{VALUE} is not a valid status' },
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
      validate: {
        validator: (value) => value <= new Date(),
        message: 'Applied date cannot be in the future',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes too long'],
    },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Speeds up "filter by status, newest first" queries
applicationSchema.index({ status: 1, appliedDate: -1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;