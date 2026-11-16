const Consultation = require('../models/Consultation');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');
const Notification = require('../models/Notification');
const FollowUp = require('../models/FollowUp');

// @desc    Create new consultation record
// @route   POST /api/consultations
// @access  Private (Counselor)
const createConsultation = async (req, res) => {
  try {
    const { patientId, appointmentId, mainConcern, assessment, recommendations, counselorNotes, followUpRequired, followUpDate, isVisibleToPatient } = req.body;

    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(403).json({ success: false, message: 'Only counselors can record consultations' });
    }

    const patient = await Patient.findById(patientId).populate('user', 'name');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const consultation = await Consultation.create({
      patient: patientId,
      counselor: counselor._id,
      appointment: appointmentId || null,
      mainConcern,
      assessment,
      recommendations: Array.isArray(recommendations) ? recommendations : (recommendations ? recommendations.split('\n').filter(Boolean) : []),
      counselorNotes: counselorNotes || '',
      followUpRequired: !!followUpRequired,
      followUpDate: followUpDate || null,
      isVisibleToPatient: isVisibleToPatient !== undefined ? isVisibleToPatient : true,
    });

    // If follow-up required, auto-create FollowUp entry
    if (followUpRequired && followUpDate) {
      await FollowUp.create({
        patient: patientId,
        counselor: counselor._id,
        consultation: consultation._id,
        followUpDate: new Date(followUpDate),
        reason: `Follow-up for: ${mainConcern}`,
        status: 'Upcoming',
      });
    }

    // Send notification to patient if visible
    if (consultation.isVisibleToPatient) {
      await Notification.create({
        user: patient.user._id,
        title: 'New Consultation Record Added',
        message: `Dr. ${req.user.name} has recorded consultation notes and recommendations for your visit.`,
        type: 'consultation',
        link: '/patient/consultations',
      });
    }

    return res.status(201).json({ success: true, message: 'Consultation record saved', consultation });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get consultations (filtered by role or patientId)
// @route   GET /api/consultations
// @access  Private
const getConsultations = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.json({ success: true, count: 0, consultations: [] });
      query = { patient: patient._id, isVisibleToPatient: true };
    } else if (req.query.patientId) {
      query = { patient: req.query.patientId };
    }

    const consultations = await Consultation.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email specialization' } })
      .populate('appointment')
      .sort({ consultationDate: -1 });

    return res.json({ success: true, count: consultations.length, consultations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createConsultation,
  getConsultations,
};
