const express = require('express');
const router = express.Router();
const {
  getAdminAnalytics,
  getAdminPatients,
  getAdminCounselors,
  getAdminAppointments,
  getAdminUsers,
  createCounselorAccount,
  toggleUserStatus,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/analytics',     protect, authorize('admin'), getAdminAnalytics);
router.get('/patients',      protect, authorize('admin'), getAdminPatients);
router.get('/counselors',    protect, authorize('admin'), getAdminCounselors);
router.get('/appointments',  protect, authorize('admin'), getAdminAppointments);
router.get('/users',         protect, authorize('admin'), getAdminUsers);
router.post('/counselors',   protect, authorize('admin'), createCounselorAccount);
router.put('/users/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

module.exports = router;
