const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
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
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required'],
  },
  timeSlot: {
    type: String,
    required: [true, 'Time slot is required'],
  },
  consultationReason: {
    type: String,
    required: [true, 'Reason for consultation is required'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected', 'Rescheduled', 'Reschedule Requested'],
    default: 'Pending',
  },
  counselorNotes: {
    type: String,
    default: '',
  },
  cancelReason: {
    type: String,
    default: '',
  },
  // Rescheduling support
  rescheduleRequest: {
    requestedDate: Date,
    requestedSlot: String,
    requestedBy: { type: String, enum: ['patient', 'counselor'] },
    requestedAt: Date,
    previousDate: Date,
    previousSlot: String,
  },
}, { timestamps: true });

// Compound index for fast conflict detection (not unique — status variations allowed)
appointmentSchema.index({ counselor: 1, appointmentDate: 1, timeSlot: 1 });
appointmentSchema.index({ patient: 1, appointmentDate: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
