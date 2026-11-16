const GeneticReport = require('../models/GeneticReport');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');
const Notification = require('../models/Notification');
const path = require('path');
const fs = require('fs');

// @desc    Upload new genetic test report
// @route   POST /api/reports/upload
// @access  Private (Patient / Counselor)
const uploadReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a valid file (PDF, JPG, PNG)' });
    }

    const { reportName, testType, laboratory } = req.body;
    let patientId = req.body.patientId;

    if (!patientId) {
      const patient = await Patient.findOne({ user: req.user._id });
      if (patient) patientId = patient._id;
    }

    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient profile reference is required' });
    }

    const report = await GeneticReport.create({
      patient: patientId,
      reportName: reportName || req.file.originalname,
      testType: testType || 'Genetic Panel Test',
      laboratory: laboratory || 'GeneCare Diagnostics',
      filePath: req.file.filename,
      originalFileName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      reviewStatus: 'Uploaded',
    });

    const patientObj = await Patient.findById(patientId).populate('user', 'name');
    if (patientObj && patientObj.assignedCounselor) {
      const counselorObj = await Counselor.findById(patientObj.assignedCounselor);
      if (counselorObj) {
        await Notification.create({
          user: counselorObj.user,
          title: 'New Genetic Test Report Uploaded',
          message: `${patientObj.user.name} uploaded a new report: ${report.reportName}.`,
          type: 'report',
          link: '/counselor/reports',
        });
      }
    }

    return res.status(201).json({ success: true, message: 'Report uploaded successfully', report });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reports (filtered by patient or counselor)
// @route   GET /api/reports
// @access  Private
const getReports = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.json({ success: true, count: 0, reports: [] });
      query.patient = patient._id;
    } else if (req.query.patientId) {
      query.patient = req.query.patientId;
    }

    const reports = await GeneticReport.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'reviewedBy', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: reports.length, reports });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download / Stream genetic report file (Protected authorization check)
// @route   GET /api/reports/:id/download
// @access  Private
const downloadReportFile = async (req, res) => {
  try {
    const report = await GeneticReport.findById(req.params.id).populate('patient');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Security check: patient can only download their own, counselors and admins can access
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient || report.patient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized access to file' });
      }
    }

    const filePath = path.join(__dirname, '../uploads', report.filePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server' });
    }

    res.setHeader('Content-Type', report.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${report.originalFileName}"`);
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update report review status (Counselor)
// @route   PUT /api/reports/:id/review
// @access  Private (Counselor)
const reviewReport = async (req, res) => {
  try {
    const { reviewStatus, counselorNotes } = req.body;
    const report = await GeneticReport.findById(req.params.id).populate({ path: 'patient', populate: { path: 'user', select: 'name _id' } });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const counselor = await Counselor.findOne({ user: req.user._id });

    if (reviewStatus) report.reviewStatus = reviewStatus;
    if (counselorNotes !== undefined) report.counselorNotes = counselorNotes;
    if (counselor) report.reviewedBy = counselor._id;
    report.reviewedAt = new Date();

    await report.save();

    await Notification.create({
      user: report.patient.user._id,
      title: 'Genetic Report Reviewed',
      message: `Your report "${report.reportName}" has been marked as ${report.reviewStatus} by your counselor.`,
      type: 'report',
      link: '/patient/reports',
    });

    return res.json({ success: true, message: 'Report review updated', report });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadReport,
  getReports,
  downloadReportFile,
  reviewReport,
};
