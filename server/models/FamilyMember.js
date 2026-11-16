const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Family member name is required'],
    trim: true,
  },
  relationship: {
    type: String,
    enum: ['Father', 'Mother', 'Brother', 'Sister', 'Grandfather', 'Grandmother', 'Uncle', 'Aunt', 'Cousin', 'Child', 'Other'],
    required: [true, 'Relationship is required'],
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true,
  },
  age: {
    type: Number,
  },
  livingStatus: {
    type: String,
    enum: ['Living', 'Deceased', 'Unknown'],
    default: 'Living',
  },
  healthConditions: {
    type: [String],
    default: [],
  },
  geneticConditions: {
    type: [String],
    default: [],
  },
  notes: {
    type: String,
    default: '',
  },
  // Parent links for interactive family tree building
  fatherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FamilyMember',
  },
  motherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FamilyMember',
  },
}, { timestamps: true });

module.exports = mongoose.model('FamilyMember', familyMemberSchema);
