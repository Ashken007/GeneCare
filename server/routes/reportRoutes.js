const express = require('express');
const router = express.Router();
const { uploadReport, getReports, downloadReportFile, reviewReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const upload = require('../middleware/upload');

router.post('/upload', protect, upload.single('file'), uploadReport);
router.get('/', protect, getReports);
router.get('/:id/download', protect, downloadReportFile);
router.put('/:id/review', protect, authorize('counselor'), reviewReport);

module.exports = router;
