const express = require('express');
const router = express.Router();
const {
  getAvailableSlots,
  createAppointment,
  getAppointments,
  requestReschedule,
  updateAppointmentStatus,
  cancelAppointment,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// Feature A: Get available slots for a counselor on a date
router.get('/availability', protect, getAvailableSlots);

// Feature B+C: Secure booking
router.post('/', protect, authorize('patient'), createAppointment);

// Feature D: Get appointments (patient → own, counselor → own)
router.get('/', protect, getAppointments);

// Feature E: Patient requests reschedule
router.put('/:id/reschedule-request', protect, authorize('patient'), requestReschedule);

// Feature F + G: Status updates (confirm, reject, complete, cancel, counselor-reschedule)
router.put('/:id/status', protect, updateAppointmentStatus);

// Feature F: Patient explicitly cancels
router.delete('/:id', protect, authorize('patient'), cancelAppointment);

module.exports = router;
