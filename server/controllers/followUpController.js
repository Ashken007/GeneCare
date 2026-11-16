const FollowUp = require('../models/FollowUp');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');
const Notification = require('../models/Notification');

// @desc    Create follow-up
// @route   POST /api/follow-ups
// @access  Private (Counselor)
const createFollowUp = async (req, res) => {
  try {
    const { patientId, followUpDate, reason, notes } = req.body;

    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(403).json({ success: false, message: 'Only counselors can create follow-ups' });
    }

    const patient = await Patient.findById(patientId).populate('user', 'name');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const followUp = await FollowUp.create({
      patient: patientId,
      counselor: counselor._id,
      followUpDate: new Date(followUpDate),
      reason,
      notes: notes || '',
      status: 'Upcoming',
    });

    await Notification.create({
      user: patient.user._id,
      title: 'Follow-Up Consultation Scheduled',
      message: `A follow-up consultation has been scheduled for ${new Date(followUpDate).toLocaleDateString()}. Reason: ${reason}`,
      type: 'followup',
      link: '/patient/follow-ups',
    });

    return res.status(201).json({ success: true, message: 'Follow-up scheduled', followUp });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get follow-ups list
// @route   GET /api/follow-ups
// @access  Private
const getFollowUps = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.json({ success: true, count: 0, followUps: [] });
      query.patient = patient._id;
    } else if (req.user.role === 'counselor') {
      const counselor = await Counselor.findOne({ user: req.user._id });
      if (counselor) query.counselor = counselor._id;
    }

    const followUps = await FollowUp.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email' } })
      .sort({ followUpDate: 1 });

    return res.json({ success: true, count: followUps.length, followUps });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update follow-up status (Completed, Cancelled, Missed)
// @route   PUT /api/follow-ups/:id/status
// @access  Private (Counselor)
const updateFollowUpStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const followUp = await FollowUp.findById(req.params.id);

    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up record not found' });
    }

    if (status) followUp.status = status;
    if (notes !== undefined) followUp.notes = notes;

    await followUp.save();
    return res.json({ success: true, message: 'Follow-up status updated', followUp });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createFollowUp,
  getFollowUps,
  updateFollowUpStatus,
};
