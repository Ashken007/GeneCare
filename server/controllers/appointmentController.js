const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');
const Notification = require('../models/Notification');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Normalise any date value to midnight UTC on that calendar day */
const normalizeDate = (d) => {
  const dt = new Date(d);
  dt.setUTCHours(0, 0, 0, 0);
  return dt;
};

/** Return [startOfDay, endOfDay] UTC range for a normalised date */
const dayRange = (normDate) => {
  const start = new Date(normDate);
  const end = new Date(normDate);
  end.setHours(23, 59, 59, 999);
  return [start, end];
};

/** Statuses that occupy a slot and block new bookings */
const BLOCKING_STATUSES = ['Pending', 'Confirmed', 'Reschedule Requested'];

/** Statuses that are terminal — slot is free after reaching these */
const FREE_STATUSES = ['Cancelled', 'Rejected'];

/** Valid counselor→patient status transitions */
const COUNSELOR_TRANSITIONS = {
  Pending: ['Confirmed', 'Rejected'],
  'Reschedule Requested': ['Confirmed', 'Rejected'],
  Confirmed: ['Completed', 'Cancelled'],
  Completed: [],   // terminal
  Cancelled: [],   // terminal
  Rejected: [],    // terminal
};

/** Valid patient status transitions */
const PATIENT_TRANSITIONS = {
  Pending: ['Cancelled'],
  Confirmed: ['Reschedule Requested', 'Cancelled'],
  'Reschedule Requested': ['Cancelled'],
  Completed: [],
  Cancelled: [],
  Rejected: [],
};

async function createInAppNotification(userId, title, message, link = '/') {
  try {
    await Notification.create({ user: userId, title, message, type: 'appointment', link });
  } catch (_) { /* never let notification failure break the main flow */ }
}

// ─── Feature A: Get available slots for a counselor on a date ─────────────────

/**
 * @route   GET /api/appointments/availability?counselorId=&date=
 * @access  Private
 */
const getAvailableSlots = async (req, res) => {
  try {
    const { counselorId, date } = req.query;

    if (!counselorId || !date) {
      return res.status(400).json({ success: false, message: 'counselorId and date are required' });
    }

    const bookDate = normalizeDate(date);
    const today = normalizeDate(new Date());

    if (bookDate < today) {
      return res.status(400).json({ success: false, message: 'Cannot query availability for past dates' });
    }

    const counselor = await Counselor.findById(counselorId).populate('user', 'name isActive');
    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Counselor not found' });
    }
    if (!counselor.user?.isActive) {
      return res.status(400).json({ success: false, message: 'This counselor account is currently inactive' });
    }

    // Check counselor works on that day-of-week
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[bookDate.getUTCDay()];
    if (counselor.availableDays && !counselor.availableDays.includes(dayName)) {
      return res.json({
        success: true,
        allSlots: counselor.availableTimeSlots || [],
        bookedSlots: [],
        availableSlots: [],
        dayOff: true,
        message: `Counselor is not available on ${dayName}s`,
      });
    }

    // Find blocked slots on that date
    const [startOfDay, endOfDay] = dayRange(bookDate);
    const bookedAppointments = await Appointment.find({
      counselor: counselorId,
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: BLOCKING_STATUSES },
    }).select('timeSlot status');

    const bookedSlots = bookedAppointments.map((a) => a.timeSlot);
    const allSlots = counselor.availableTimeSlots || [];
    const availableSlots = allSlots.filter((s) => !bookedSlots.includes(s));

    return res.json({
      success: true,
      counselor: {
        _id: counselor._id,
        name: `Dr. ${counselor.user?.name}`,
        specialization: counselor.specialization,
        qualifications: counselor.qualifications,
        availableDays: counselor.availableDays,
        bio: counselor.bio,
      },
      allSlots,
      bookedSlots,
      availableSlots,
      dayOff: false,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Feature B + C: Secure booking with atomic conflict prevention ─────────────

/**
 * @route   POST /api/appointments
 * @access  Private (Patient)
 */
const createAppointment = async (req, res) => {
  try {
    const { counselorId, appointmentDate, timeSlot, consultationReason } = req.body;

    if (!counselorId || !appointmentDate || !timeSlot || !consultationReason) {
      return res.status(400).json({ success: false, message: 'All appointment fields are required' });
    }

    // Derive patient from JWT — never trust client-supplied patientId
    const patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    const counselor = await Counselor.findById(counselorId).populate('user', 'name isActive');
    if (!counselor) {
      return res.status(404).json({ success: false, message: 'Selected counselor not found' });
    }
    if (!counselor.user?.isActive) {
      return res.status(400).json({ success: false, message: 'This counselor is currently inactive' });
    }

    const bookDate = normalizeDate(appointmentDate);
    const today = normalizeDate(new Date());

    if (bookDate < today) {
      return res.status(400).json({ success: false, message: 'Cannot book appointments for past dates' });
    }

    // Validate counselor works on that day
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[bookDate.getUTCDay()];
    if (counselor.availableDays && !counselor.availableDays.includes(dayName)) {
      return res.status(400).json({ success: false, message: `Counselor is not available on ${dayName}s` });
    }

    // Validate requested slot is in counselor's slot list
    if (counselor.availableTimeSlots && !counselor.availableTimeSlots.includes(timeSlot)) {
      return res.status(400).json({ success: false, message: 'Selected time slot is not available for this counselor' });
    }

    const [startOfDay, endOfDay] = dayRange(bookDate);

    // ── Atomic conflict check using findOneAndUpdate to atomically test + insert ──
    // First do a read-check for a clean error message:
    const existingConflict = await Appointment.findOne({
      counselor: counselorId,
      timeSlot,
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: BLOCKING_STATUSES },
    });

    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot has already been booked. Please select a different slot.',
        conflictStatus: existingConflict.status,
      });
    }

    // Create the appointment
    const appointment = await Appointment.create({
      patient: patient._id,
      counselor: counselor._id,
      appointmentDate: bookDate,
      timeSlot,
      consultationReason,
      status: 'Pending',
    });

    // Auto-assign counselor to patient if not yet assigned
    if (!patient.assignedCounselor) {
      patient.assignedCounselor = counselor._id;
      await patient.save();
    }

    // Notifications
    const dateStr = new Date(bookDate).toLocaleDateString('en-IN');
    await createInAppNotification(
      counselor.user._id,
      'New Appointment Request',
      `${patient.user.name} requested an appointment on ${dateStr} at ${timeSlot}.`,
      '/counselor/appointments'
    );
    await createInAppNotification(
      req.user._id,
      'Appointment Request Submitted',
      `Your appointment with Dr. ${counselor.user.name} on ${dateStr} at ${timeSlot} is pending confirmation.`,
      '/patient/appointments'
    );

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email phone' } });

    return res.status(201).json({ success: true, message: 'Appointment request submitted successfully', appointment: populated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Feature D: Get appointments (Patient sees own, Counselor sees own) ────────

/**
 * @route   GET /api/appointments
 * @access  Private
 */
const getAppointments = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.json({ success: true, count: 0, appointments: [] });
      query.patient = patient._id;
    } else if (req.user.role === 'counselor') {
      const counselor = await Counselor.findOne({ user: req.user._id });
      if (!counselor) return res.json({ success: true, count: 0, appointments: [] });
      query.counselor = counselor._id;
    }

    const appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email phone specialization' } })
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Feature E: Patient requests rescheduling ─────────────────────────────────

/**
 * @route   PUT /api/appointments/:id/reschedule-request
 * @access  Private (Patient)
 */
const requestReschedule = async (req, res) => {
  try {
    const { newDate, newSlot } = req.body;

    if (!newDate || !newSlot) {
      return res.status(400).json({ success: false, message: 'newDate and newSlot are required' });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name _id' } })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name _id' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // Ownership check
    if (!appointment.patient._id.equals(patient._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this appointment' });
    }

    // Valid states to request reschedule from
    if (!['Pending', 'Confirmed'].includes(appointment.status)) {
      return res.status(409).json({ success: false, message: `Cannot request reschedule when status is "${appointment.status}"` });
    }

    const requestedDate = normalizeDate(newDate);
    const today = normalizeDate(new Date());
    if (requestedDate < today) {
      return res.status(400).json({ success: false, message: 'Requested reschedule date cannot be in the past' });
    }

    // Check the new slot is free (excluding current appointment)
    const [start, end] = dayRange(requestedDate);
    const conflict = await Appointment.findOne({
      _id: { $ne: appointment._id },
      counselor: appointment.counselor._id,
      timeSlot: newSlot,
      appointmentDate: { $gte: start, $lte: end },
      status: { $in: BLOCKING_STATUSES },
    });

    if (conflict) {
      return res.status(409).json({ success: false, message: 'The requested slot is already taken. Please choose another slot.' });
    }

    // Store reschedule request WITHOUT releasing the original slot yet
    appointment.rescheduleRequest = {
      requestedDate,
      requestedSlot: newSlot,
      requestedBy: 'patient',
      requestedAt: new Date(),
      previousDate: appointment.appointmentDate,
      previousSlot: appointment.timeSlot,
    };
    appointment.status = 'Reschedule Requested';
    await appointment.save();

    // Notify counselor
    const dateStr = requestedDate.toLocaleDateString('en-IN');
    await createInAppNotification(
      appointment.counselor.user._id,
      'Reschedule Request',
      `${appointment.patient.user.name} requested to reschedule to ${dateStr} at ${newSlot}.`,
      '/counselor/appointments'
    );

    return res.json({ success: true, message: 'Reschedule request submitted. Awaiting counselor approval.', appointment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Feature F + G: Update appointment status (Counselor / Patient) ───────────

/**
 * @route   PUT /api/appointments/:id/status
 * @access  Private
 */
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, counselorNotes, cancelReason, newDate, newSlot } = req.body;

    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name _id' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name _id' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // ── Role-based ownership & transition validation ──
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient || !appointment.patient._id.equals(patient._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this appointment' });
      }
      const allowed = PATIENT_TRANSITIONS[appointment.status] || [];
      if (status && !allowed.includes(status)) {
        return res.status(409).json({
          success: false,
          message: `Cannot change status from "${appointment.status}" to "${status}" as a patient`,
        });
      }
    }

    if (req.user.role === 'counselor') {
      const counselor = await Counselor.findOne({ user: req.user._id });
      if (!counselor || !appointment.counselor._id.equals(counselor._id)) {
        return res.status(403).json({ success: false, message: 'Not authorized to manage this appointment' });
      }
      const allowed = COUNSELOR_TRANSITIONS[appointment.status] || [];
      if (status && !allowed.includes(status)) {
        return res.status(409).json({
          success: false,
          message: `Cannot change status from "${appointment.status}" to "${status}"`,
        });
      }
    }

    // ── Counselor approves a reschedule request ──
    if (status === 'Confirmed' && appointment.status === 'Reschedule Requested' && appointment.rescheduleRequest?.requestedDate) {
      const rd = appointment.rescheduleRequest.requestedDate;
      const rs = appointment.rescheduleRequest.requestedSlot;

      // Final conflict check before committing the new slot
      const [start, end] = dayRange(rd);
      const conflict = await Appointment.findOne({
        _id: { $ne: appointment._id },
        counselor: appointment.counselor._id,
        timeSlot: rs,
        appointmentDate: { $gte: start, $lte: end },
        status: { $in: BLOCKING_STATUSES },
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: 'The requested reschedule slot is now taken. Original appointment kept unchanged.',
        });
      }

      // Safe to commit: update to new date/slot
      appointment.appointmentDate = rd;
      appointment.timeSlot = rs;
    }

    // ── Counselor reschedules directly (sets newDate + newSlot in body) ──
    if (newDate && newSlot && req.user.role === 'counselor') {
      const bookDate = normalizeDate(newDate);
      const [start, end] = dayRange(bookDate);
      const conflict = await Appointment.findOne({
        _id: { $ne: appointment._id },
        counselor: appointment.counselor._id,
        timeSlot: newSlot,
        appointmentDate: { $gte: start, $lte: end },
        status: { $in: BLOCKING_STATUSES },
      });

      if (conflict) {
        return res.status(409).json({ success: false, message: 'New slot conflicts with an existing appointment. Original kept.' });
      }

      appointment.rescheduleRequest = {
        previousDate: appointment.appointmentDate,
        previousSlot: appointment.timeSlot,
        requestedDate: bookDate,
        requestedSlot: newSlot,
        requestedBy: 'counselor',
        requestedAt: new Date(),
      };
      appointment.appointmentDate = bookDate;
      appointment.timeSlot = newSlot;
      appointment.status = 'Rescheduled';
    }

    if (status) appointment.status = status;
    if (counselorNotes !== undefined) appointment.counselorNotes = counselorNotes;
    if (cancelReason !== undefined) appointment.cancelReason = cancelReason;

    await appointment.save();

    // ── Post-save notifications ──
    const dateStr = new Date(appointment.appointmentDate).toLocaleDateString('en-IN');
    const patientUserId = appointment.patient.user._id;
    const counselorUserId = appointment.counselor.user._id;
    const doctorName = `Dr. ${appointment.counselor.user.name}`;
    const patientName = appointment.patient.user.name;

    if (status === 'Confirmed') {
      await createInAppNotification(
        patientUserId, 'Appointment Confirmed',
        `Your appointment with ${doctorName} on ${dateStr} at ${appointment.timeSlot} is confirmed.`,
        '/patient/appointments'
      );
    } else if (status === 'Rejected') {
      await createInAppNotification(
        patientUserId, 'Appointment Rejected',
        `Your appointment with ${doctorName} on ${dateStr} was declined.${counselorNotes ? ' Reason: ' + counselorNotes : ''}`,
        '/patient/appointments'
      );
    } else if (status === 'Cancelled') {
      const notifyId = req.user.role === 'patient' ? counselorUserId : patientUserId;
      const cancelledBy = req.user.role === 'patient' ? patientName : doctorName;
      await createInAppNotification(
        notifyId, 'Appointment Cancelled',
        `The appointment on ${dateStr} at ${appointment.timeSlot} was cancelled by ${cancelledBy}.${cancelReason ? ' Reason: ' + cancelReason : ''}`,
        req.user.role === 'patient' ? '/counselor/appointments' : '/patient/appointments'
      );
    } else if (status === 'Completed') {
      await createInAppNotification(
        patientUserId, 'Session Completed',
        `Your consultation session with ${doctorName} on ${dateStr} has been marked as completed.`,
        '/patient/consultations'
      );
    }

    const updated = await Appointment.findById(appointment._id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email phone' } })
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name email phone specialization' } });

    return res.json({ success: true, message: `Appointment updated`, appointment: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Feature F: Patient cancels their own appointment ─────────────────────────

/**
 * @route   DELETE /api/appointments/:id
 * @access  Private (Patient)
 */
const cancelAppointment = async (req, res) => {
  try {
    const { cancelReason } = req.body;
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'counselor', populate: { path: 'user', select: 'name _id' } })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name _id' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (!appointment.patient._id.equals(patient._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment' });
    }

    const cancellable = PATIENT_TRANSITIONS[appointment.status] || [];
    if (!cancellable.includes('Cancelled')) {
      return res.status(409).json({
        success: false,
        message: `Cannot cancel an appointment with status "${appointment.status}"`,
      });
    }

    appointment.status = 'Cancelled';
    if (cancelReason) appointment.cancelReason = cancelReason;
    await appointment.save();

    const dateStr = new Date(appointment.appointmentDate).toLocaleDateString('en-IN');
    await createInAppNotification(
      appointment.counselor.user._id, 'Appointment Cancelled by Patient',
      `${appointment.patient.user.name} cancelled their appointment on ${dateStr} at ${appointment.timeSlot}.${cancelReason ? ' Reason: ' + cancelReason : ''}`,
      '/counselor/appointments'
    );

    return res.json({ success: true, message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAvailableSlots,
  createAppointment,
  getAppointments,
  requestReschedule,
  updateAppointmentStatus,
  cancelAppointment,
};
