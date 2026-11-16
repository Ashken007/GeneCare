const express = require('express');
const router = express.Router();
const { createConsultation, getConsultations } = require('../controllers/consultationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.post('/', protect, authorize('counselor'), createConsultation);
router.get('/', protect, getConsultations);

module.exports = router;
