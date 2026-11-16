const Counselor = require('../models/Counselor');
const User = require('../models/User');

// @desc    Get all counselors (Public / Patient / Admin)
// @route   GET /api/counselors
// @access  Public or Protected
const getAllCounselors = async (req, res) => {
  try {
    const counselors = await Counselor.find()
      .populate('user', 'name email phone isActive')
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: counselors.length, counselors });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get counselor by ID
// @route   GET /api/counselors/:id
// @access  Public or Protected
const getCounselorById = async (req, res) => {
  try {
    const counselor = await Counselor.findById(req.params.id).populate('user', 'name email phone isActive');
    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor not found' });
    }
    return res.json({ success: true, counselor });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update counselor profile / schedule
// @route   PUT /api/counselors/profile
// @access  Private (Counselor)
const updateCounselorProfile = async (req, res) => {
  try {
    const { specialization, qualifications, experienceYears, bio, availableDays, availableTimeSlots } = req.body;

    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor record not found' });
    }

    if (specialization) counselor.specialization = specialization;
    if (qualifications) counselor.qualifications = qualifications;
    if (experienceYears !== undefined) counselor.experienceYears = experienceYears;
    if (bio !== undefined) counselor.bio = bio;
    if (availableDays) counselor.availableDays = availableDays;
    if (availableTimeSlots) counselor.availableTimeSlots = availableTimeSlots;

    await counselor.save();

    const updated = await Counselor.findById(counselor._id).populate('user', 'name email phone');
    return res.json({ success: true, message: 'Counselor profile updated successfully', counselor: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get assigned patients for logged-in counselor
// @route   GET /api/counselors/patients
// @access  Private (Counselor, Admin)
const getCounselorPatients = async (req, res) => {
  try {
    const Patient = require('../models/Patient');
    let query = {};
    if (req.user.role === 'counselor') {
      const counselor = await Counselor.findOne({ user: req.user._id });
      if (counselor) {
        // Find patients assigned to this counselor or all unassigned/assigned patients
        query = { $or: [{ assignedCounselor: counselor._id }, { assignedCounselor: { $exists: false } }, { assignedCounselor: null }] };
      }
    }

    const patients = await Patient.find(query)
      .populate('user', 'name email phone isActive createdAt')
      .populate({
        path: 'assignedCounselor',
        populate: { path: 'user', select: 'name email' }
      })
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: patients.length, patients });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all appointments for logged-in counselor
// @route   GET /api/counselors/appointments
// @access  Private (Counselor)
const getCounselorAppointments = async (req, res) => {
  try {
    const Appointment = require('../models/Appointment');
    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.json({ success: true, count: 0, appointments: [] });
    }

    const appointments = await Appointment.find({ counselor: counselor._id })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email phone specialization' } })
      .sort({ appointmentDate: 1, createdAt: -1 });

    return res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get master 7-tab clinical data for a single patient by ID
// @route   GET /api/counselors/patients/:id
// @access  Private (Counselor, Admin)
const getCounselorPatientDetail = async (req, res) => {
  try {
    const Patient = require('../models/Patient');
    const FamilyMember = require('../models/FamilyMember');
    const Report = require('../models/Report');
    const Appointment = require('../models/Appointment');
    const Consultation = require('../models/Consultation');
    const FollowUp = require('../models/FollowUp');
    const { generatePedigreeTree } = require('./familyController');

    const patient = await Patient.findById(req.params.id)
      .populate('user', 'name email phone isActive createdAt')
      .populate({
        path: 'assignedCounselor',
        populate: { path: 'user', select: 'name email' }
      });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient clinical file not found' });
    }

    const familyMembers = await FamilyMember.find({ patient: patient._id });
    const reports = await Report.find({ patient: patient._id }).sort({ createdAt: -1 });
    const appointments = await Appointment.find({ patient: patient._id }).sort({ appointmentDate: -1 });
    const consultations = await Consultation.find({ patient: patient._id }).sort({ consultationDate: -1 });
    const followUps = await FollowUp.find({ patient: patient._id }).sort({ followUpDate: 1 });

    // Generate tree format for React Flow
    const treeData = generatePedigreeTree(patient, familyMembers);

    return res.json({
      success: true,
      patient,
      familyMembers,
      treeData,
      reports,
      appointments,
      consultations,
      followUps,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllCounselors,
  getCounselorById,
  updateCounselorProfile,
  getCounselorPatients,
  getCounselorAppointments,
  getCounselorPatientDetail,
};

