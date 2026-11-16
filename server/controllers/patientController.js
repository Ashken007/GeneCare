const Patient = require('../models/Patient');
const User = require('../models/User');

// @desc    Get patient profile (logged in patient or by ID for counselor/admin)
// @route   GET /api/patients/profile or /api/patients/:id
// @access  Private
const getPatientProfile = async (req, res) => {
  try {
    let patient;
    if (req.params.id) {
      patient = await Patient.findById(req.params.id)
        .populate('user', 'name email phone isActive createdAt')
        .populate({
          path: 'assignedCounselor',
          populate: { path: 'user', select: 'name email phone' }
        });
    } else {
      patient = await Patient.findOne({ user: req.user._id })
        .populate('user', 'name email phone isActive createdAt')
        .populate({
          path: 'assignedCounselor',
          populate: { path: 'user', select: 'name email phone' }
        });
    }

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    return res.json({ success: true, patient });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private (Patient)
const updatePatientProfile = async (req, res) => {
  try {
    const { name, phone, dateOfBirth, gender, address, emergencyContactName, emergencyContactPhone, bloodGroup } = req.body;

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient record not found' });
    }

    // Update user fields
    if (name || phone !== undefined) {
      const user = await User.findById(req.user._id);
      if (name) user.name = name;
      if (phone !== undefined) user.phone = phone;
      await user.save();
    }

    // Update patient fields
    if (dateOfBirth) patient.dateOfBirth = dateOfBirth;
    if (gender) patient.gender = gender;
    if (address !== undefined) patient.address = address;
    if (emergencyContactName !== undefined) patient.emergencyContactName = emergencyContactName;
    if (emergencyContactPhone !== undefined) patient.emergencyContactPhone = emergencyContactPhone;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;

    await patient.save();

    const updatedPatient = await Patient.findById(patient._id).populate('user', 'name email phone');

    return res.json({ success: true, message: 'Profile updated successfully', patient: updatedPatient });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all patients (for counselor / admin)
// @route   GET /api/patients
// @access  Private (Counselor, Admin)
const getAllPatients = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'counselor') {
      const Counselor = require('../models/Counselor');
      const counselor = await Counselor.findOne({ user: req.user._id });
      if (counselor) {
        // Counselors see all patients or their assigned patients
        // Showing all patients for flexibility with assign capability
        query = {};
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

module.exports = {
  getPatientProfile,
  updatePatientProfile,
  getAllPatients,
};
