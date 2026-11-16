const User = require('../models/User');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');
const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');
const FollowUp = require('../models/FollowUp');
const GeneticReport = require('../models/GeneticReport');

// @desc    Get system-wide analytics for Admin Dashboard
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAdminAnalytics = async (req, res) => {
  try {
    const totalPatients = await Patient.countDocuments();
    const totalCounselors = await Counselor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'Pending' });
    const completedAppointments = await Appointment.countDocuments({ status: 'Completed' });
    const totalReports = await GeneticReport.countDocuments();

    // Status distribution
    const statusAgg = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const appointmentStatusData = statusAgg.map(item => ({ name: item._id, value: item.count }));

    // Real monthly appointment trend — last 6 calendar months
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const now = new Date();
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return { year: d.getFullYear(), month: d.getMonth(), label: monthNames[d.getMonth()] };
    });
    const apptMonthAgg = await Appointment.aggregate([
      { $match: { appointmentDate: { $gte: new Date(last6Months[0].year, last6Months[0].month, 1) } } },
      { $group: { _id: { year: { $year: '$appointmentDate' }, month: { $month: '$appointmentDate' } }, count: { $sum: 1 } } },
    ]);
    const consultMonthAgg = await Consultation.aggregate([
      { $match: { consultationDate: { $gte: new Date(last6Months[0].year, last6Months[0].month, 1) } } },
      { $group: { _id: { year: { $year: '$consultationDate' }, month: { $month: '$consultationDate' } }, count: { $sum: 1 } } },
    ]);
    const monthlyData = last6Months.map(m => {
      const appt = apptMonthAgg.find(a => a._id.year === m.year && a._id.month === m.month + 1);
      const consult = consultMonthAgg.find(a => a._id.year === m.year && a._id.month === m.month + 1);
      return { month: m.label, appointments: appt?.count || 0, consultations: consult?.count || 0 };
    });

    // Follow-up status distribution
    const followupAgg = await FollowUp.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const followUpStatusData = followupAgg.map(item => ({ name: item._id, value: item.count }));

    return res.json({
      success: true,
      stats: {
        totalPatients,
        totalCounselors,
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        totalReports,
      },
      charts: {
        appointmentStatusData,
        monthlyData,
        followUpStatusData,
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add new genetic counselor account
// @route   POST /api/admin/counselors
// @access  Private (Admin)
const createCounselorAccount = async (req, res) => {
  let createdUser = null;
  try {
    const { name, email, password, phone, specialization, qualifications, experienceYears, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    // Step 1: create User
    createdUser = await User.create({
      name,
      email,
      password: password || 'Counselor@123',
      phone: phone || '',
      role: 'counselor',
    });

    // Step 2: create Counselor profile — if this fails, roll back User
    const counselor = await Counselor.create({
      user: createdUser._id,
      specialization: specialization || 'General Genetic Counseling',
      qualifications: qualifications || 'M.Sc. Human Genetics',
      experienceYears: experienceYears ? Number(experienceYears) : 3,
      bio: bio || 'Certified genetic counselor.',
      availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
      availableTimeSlots: ['09:00 AM','10:00 AM','11:00 AM','02:00 PM','03:00 PM'],
    });

    const populated = await Counselor.findById(counselor._id).populate('user', 'name email phone isActive');
    return res.status(201).json({ success: true, message: 'Counselor account created successfully', counselor: populated });
  } catch (error) {
    // Rollback: delete the User if Counselor creation failed
    if (createdUser) {
      try { await User.findByIdAndDelete(createdUser._id); } catch (_) {}
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (Admin)
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot deactivate admin accounts' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.json({ success: true, message: `User account ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all patients for Admin Patient Directory
// @route   GET /api/admin/patients?search=&counselorId=
// @access  Private (Admin)
const getAdminPatients = async (req, res) => {
  try {
    const { search, counselorId } = req.query;

    // Build patient query
    let patientQuery = {};
    if (counselorId) patientQuery.assignedCounselor = counselorId;

    let patients = await Patient.find(patientQuery)
      .populate('user', 'name email phone isActive createdAt')
      .populate({ path: 'assignedCounselor', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 });

    // Apply search filter (post-query since it's on populated user fields)
    if (search) {
      const q = search.toLowerCase();
      patients = patients.filter(p =>
        p.user?.name?.toLowerCase().includes(q) ||
        p.user?.email?.toLowerCase().includes(q) ||
        p.user?.phone?.toLowerCase().includes(q)
      );
    }

    // Strip password/sensitive fields — only return safe fields
    const safePatients = patients.map(p => ({
      _id: p._id,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      dateOfBirth: p.dateOfBirth,
      address: p.address,
      createdAt: p.createdAt,
      user: {
        _id: p.user?._id,
        name: p.user?.name,
        email: p.user?.email,
        phone: p.user?.phone,
        isActive: p.user?.isActive,
        createdAt: p.user?.createdAt,
      },
      assignedCounselor: p.assignedCounselor ? {
        _id: p.assignedCounselor._id,
        specialization: p.assignedCounselor.specialization,
        user: { name: p.assignedCounselor.user?.name, email: p.assignedCounselor.user?.email },
      } : null,
    }));

    return res.json({ success: true, count: safePatients.length, patients: safePatients });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all counselors for Admin Counselors Directory
// @route   GET /api/admin/counselors?search=&specialization=
// @access  Private (Admin)
const getAdminCounselors = async (req, res) => {
  try {
    const { search, specialization } = req.query;

    let counselors = await Counselor.find()
      .populate('user', 'name email phone isActive createdAt')
      .sort({ createdAt: -1 });

    // Filter by specialization
    if (specialization) {
      counselors = counselors.filter(c =>
        c.specialization?.toLowerCase().includes(specialization.toLowerCase())
      );
    }

    // Filter by search
    if (search) {
      const q = search.toLowerCase();
      counselors = counselors.filter(c =>
        c.user?.name?.toLowerCase().includes(q) ||
        c.user?.email?.toLowerCase().includes(q) ||
        c.specialization?.toLowerCase().includes(q)
      );
    }

    // Strip sensitive fields
    const safeCounselors = counselors.map(c => ({
      _id: c._id,
      specialization: c.specialization,
      qualifications: c.qualifications,
      experienceYears: c.experienceYears,
      bio: c.bio,
      availableDays: c.availableDays,
      availableTimeSlots: c.availableTimeSlots,
      createdAt: c.createdAt,
      user: {
        _id: c.user?._id,
        name: c.user?.name,
        email: c.user?.email,
        phone: c.user?.phone,
        isActive: c.user?.isActive,
      },
    }));

    return res.json({ success: true, count: safeCounselors.length, counselors: safeCounselors });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all appointments system-wide
// @route   GET /api/admin/appointments?search=&status=&counselorId=
// @access  Private (Admin)
const getAdminAppointments = async (req, res) => {
  try {
    const { status, counselorId } = req.query;
    let query = {};
    if (status) query.status = status;
    if (counselorId) query.counselor = counselorId;

    let appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email' } })
      .sort({ appointmentDate: -1 });

    // Search filter (on populated fields)
    const { search } = req.query;
    if (search) {
      const q = search.toLowerCase();
      appointments = appointments.filter(a =>
        a.patient?.user?.name?.toLowerCase().includes(q) ||
        a.counselor?.user?.name?.toLowerCase().includes(q) ||
        a.consultationReason?.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all system users (all roles)
// @route   GET /api/admin/users?search=&role=
// @access  Private (Admin)
const getAdminUsers = async (req, res) => {
  try {
    const { search, role } = req.query;
    let query = {};
    if (role) query.role = role;

    let users = await User.find(query).select('-password').sort({ createdAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      users = users.filter(u =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAdminAnalytics,
  getAdminPatients,
  getAdminCounselors,
  getAdminAppointments,
  getAdminUsers,
  createCounselorAccount,
  toggleUserStatus,
};

