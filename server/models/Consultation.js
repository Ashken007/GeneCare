const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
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
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
  },
  consultationDate: {
    type: Date,
    default: Date.now,
  },
  mainConcern: {
    type: String,
    required: [true, 'Main concern is required'],
  },
  assessment: {
    type: String,
    required: [true, 'Assessment is required'],
  },
  recommendations: {
    type: [String],
    default: [],
  },
  counselorNotes: {
    type: String,
    default: '',
  },
  followUpRequired: {
    type: Boolean,
    default: false,
  },
  followUpDate: {
    type: Date,
  },
  isVisibleToPatient: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Consultation', consultationSchema);
