const express = require('express');
const router = express.Router();
const { createFollowUp, getFollowUps, updateFollowUpStatus } = require('../controllers/followUpController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.post('/', protect, authorize('counselor'), createFollowUp);
router.get('/', protect, getFollowUps);
router.put('/:id/status', protect, authorize('counselor'), updateFollowUpStatus);

module.exports = router;
