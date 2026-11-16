const express = require('express');
const router = express.Router();
const {
  getAllCounselors,
  getCounselorById,
  updateCounselorProfile,
  getCounselorPatients,
  getCounselorAppointments,
  getCounselorPatientDetail,
} = require('../controllers/counselorController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/', getAllCounselors);
router.get('/patients', protect, authorize('counselor', 'admin'), getCounselorPatients);
router.get('/patients/:id', protect, authorize('counselor', 'admin'), getCounselorPatientDetail);
router.get('/appointments', protect, authorize('counselor'), getCounselorAppointments);
router.get('/:id', getCounselorById);
router.put('/profile', protect, authorize('counselor'), updateCounselorProfile);

module.exports = router;

