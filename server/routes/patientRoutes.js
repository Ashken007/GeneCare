const express = require('express');
const router = express.Router();
const { getPatientProfile, updatePatientProfile, getAllPatients } = require('../controllers/patientController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/profile', protect, getPatientProfile);
router.put('/profile', protect, authorize('patient'), updatePatientProfile);
router.get('/', protect, authorize('counselor', 'admin'), getAllPatients);
router.get('/:id', protect, authorize('counselor', 'admin'), getPatientProfile);

module.exports = router;
