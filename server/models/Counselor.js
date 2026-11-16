const mongoose = require('mongoose');

const counselorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  specialization: {
    type: String,
    default: 'General Genetic Counseling',
  },
  qualifications: {
    type: String,
    default: 'M.Sc. Human Genetics',
  },
  experienceYears: {
    type: Number,
    default: 5,
  },
  bio: {
    type: String,
    default: 'Experienced genetic counselor specializing in hereditary disorders and risk assessments.',
  },
  availableDays: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  availableTimeSlots: {
    type: [String],
    default: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Counselor', counselorSchema);
