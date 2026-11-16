const mongoose = require('mongoose');

const geneticReportSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  reportName: {
    type: String,
    required: [true, 'Report name is required'],
    trim: true,
  },
  testType: {
    type: String,
    required: [true, 'Test type is required'],
    trim: true,
  },
  laboratory: {
    type: String,
    default: 'GeneCare Reference Labs',
  },
  testDate: {
    type: Date,
    default: Date.now,
  },
  filePath: {
    type: String,
    required: true,
  },
  originalFileName: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  reviewStatus: {
    type: String,
    enum: ['Uploaded', 'Under Review', 'Reviewed'],
    default: 'Uploaded',
  },
  counselorNotes: {
    type: String,
    default: '',
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counselor',
  },
  reviewedAt: {
    type: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model('GeneticReport', geneticReportSchema);
