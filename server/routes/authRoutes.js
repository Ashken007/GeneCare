const express = require('express');
const router = express.Router();
const { registerPatient, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', registerPatient);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

module.exports = router;
