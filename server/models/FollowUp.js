const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  counselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counselor',
    required: true,
  },
  consultation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Consultation',
  },
  followUpDate: {
    type: Date,
    required: [true, 'Follow-up date is required'],
  },
  reason: {
    type: String,
    required: [true, 'Follow-up reason is required'],
  },
  status: {
    type: String,
    enum: ['Upcoming', 'Completed', 'Missed', 'Cancelled'],
    default: 'Upcoming',
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('FollowUp', followUpSchema);
