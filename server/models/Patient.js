const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dateOfBirth: {
    type: Date,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Other',
  },
  address: {
    type: String,
    default: '',
  },
  emergencyContactName: {
    type: String,
    default: '',
  },
  emergencyContactPhone: {
    type: String,
    default: '',
  },
  bloodGroup: {
    type: String,
    default: '',
  },
  assignedCounselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counselor',
  },
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
