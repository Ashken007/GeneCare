const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'genecare_super_secret_jwt_key_2026_major_project', {
    expiresIn: '30d',
  });
};

// @desc    Register a new patient
// @route   POST /api/auth/register
// @access  Public
const registerPatient = async (req, res) => {
  try {
    const { name, email, password, phone, gender, dateOfBirth, address, emergencyContactName, emergencyContactPhone } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: 'patient',
    });

    const patient = await Patient.create({
      user: user._id,
      gender: gender || 'Other',
      dateOfBirth: dateOfBirth || null,
      address: address || '',
      emergencyContactName: emergencyContactName || '',
      emergencyContactPhone: emergencyContactPhone || '',
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        patientId: patient._id,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated' });
    }

    let extraId = null;
    if (user.role === 'patient') {
      const patient = await Patient.findOne({ user: user._id });
      if (patient) extraId = patient._id;
    } else if (user.role === 'counselor') {
      const counselor = await Counselor.findOne({ user: user._id });
      if (counselor) extraId = counselor._id;
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        patientId: user.role === 'patient' ? extraId : undefined,
        counselorId: user.role === 'counselor' ? extraId : undefined,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    let profile = null;

    if (user.role === 'patient') {
      profile = await Patient.findOne({ user: user._id }).populate({
        path: 'assignedCounselor',
        populate: { path: 'user', select: 'name email phone' }
      });
    } else if (user.role === 'counselor') {
      profile = await Counselor.findOne({ user: user._id });
    }

    return res.json({
      success: true,
      user,
      profile,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerPatient,
  loginUser,
  getMe,
};
