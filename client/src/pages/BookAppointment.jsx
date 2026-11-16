import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Calendar, Clock, Stethoscope, ShieldAlert, CheckCircle2, RefreshCw, User, Award } from 'lucide-react';

const BookAppointment = () => {
  const [counselors, setCounselors] = useState([]);
  const [counselorId, setCounselorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [consultationReason, setConsultationReason] = useState('');

  const [availabilityData, setAvailabilityData] = useState(null); // { allSlots, availableSlots, bookedSlots, dayOff, counselor }
  const [slotLoading, setSlotLoading] = useState(false);
  const [slotError, setSlotError] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split('T')[0];

  // Load active counselors on mount
  useEffect(() => {
    const fetchCounselors = async () => {
      try {
        const res = await api.get('/counselors');
        if (res.data.success) {
          const active = res.data.counselors.filter(c => c.user?.isActive !== false);
          setCounselors(active);
          if (active.length > 0) setCounselorId(active[0]._id);
        }
      } catch (err) {
        console.error('Failed to load counselors', err);
      }
    };
    fetchCounselors();
  }, []);

  // Whenever counselor or date changes → fetch availability
  const fetchSlots = useCallback(async () => {
    if (!counselorId || !appointmentDate) {
      setAvailabilityData(null);
      return;
    }
    setSlotLoading(true);
    setSlotError('');
    setTimeSlot('');
    setAvailabilityData(null);

    try {
      const res = await api.get('/appointments/availability', {
        params: { counselorId, date: appointmentDate },
      });
      if (res.data.success) {
        setAvailabilityData(res.data);
      }
    } catch (err) {
      setSlotError(err.response?.data?.message || 'Failed to load available slots. Please try again.');
    } finally {
      setSlotLoading(false);
    }
  }, [counselorId, appointmentDate]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!timeSlot) { setError('Please select an available time slot.'); return; }
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const res = await api.post('/appointments', {
        counselorId,
        appointmentDate,
        timeSlot,
        consultationReason,
      });

      if (res.data.success) {
        setSuccess('Appointment request submitted! Redirecting to your appointments...');
        setTimeout(() => navigate('/patient/appointments'), 1800);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to book appointment. Please try a different slot.';
      setError(msg);
      // Refresh slot availability after conflict error
      if (err.response?.status === 409) fetchSlots();
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCounselor = counselors.find(c => c._id === counselorId);

  const SlotButton = ({ slot }) => {
    const isBooked = availabilityData?.bookedSlots?.includes(slot);
    const isSelected = timeSlot === slot;
    return (
      <button
        type="button"
        disabled={isBooked}
        onClick={() => !isBooked && setTimeSlot(slot)}
        title={isBooked ? 'Slot already booked' : `Select ${slot}`}
        style={{
          padding: '0.5rem 0.85rem',
          borderRadius: 'var(--radius-sm)',
          border: `2px solid ${isSelected ? 'var(--primary)' : isBooked ? 'var(--gray-200)' : 'var(--gray-300)'}`,
          backgroundColor: isSelected ? 'var(--primary)' : isBooked ? 'var(--gray-100)' : '#fff',
          color: isSelected ? '#fff' : isBooked ? 'var(--gray-400)' : 'var(--gray-800)',
          fontWeight: isSelected ? '700' : '500',
          fontSize: '0.85rem',
          cursor: isBooked ? 'not-allowed' : 'pointer',
          textDecoration: isBooked ? 'line-through' : 'none',
          transition: 'all 0.15s ease',
        }}
      >
        {slot} {isBooked && '✕'}
      </button>
    );
  };

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Book a Genetic Counseling Session</h1>
      <p className="page-subtitle">Schedule a consultation with a certified genetic counselor</p>

      {error && (
        <div className="alert alert-danger" style={{ maxWidth: '760px', marginBottom: '1.5rem' }}>
          <ShieldAlert size={18} /> {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" style={{ maxWidth: '760px', marginBottom: '1.5rem' }}>
          <CheckCircle2 size={18} /> {success}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', maxWidth: '900px' }}>
        {/* Booking Form */}
        <div className="card">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Select Counselor */}
            <div className="form-group">
              <label className="form-label"><Stethoscope size={15} /> Step 1 — Select Genetic Counselor *</label>
              <select
                className="form-select"
                value={counselorId}
                onChange={(e) => { setCounselorId(e.target.value); setTimeSlot(''); }}
                required
              >
                {counselors.length === 0 && <option value="">Loading counselors...</option>}
                {counselors.map((c) => (
                  <option key={c._id} value={c._id}>
                    Dr. {c.user?.name} — {c.specialization}
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Select Date */}
            <div className="form-group">
              <label className="form-label"><Calendar size={15} /> Step 2 — Choose Appointment Date *</label>
              <input
                type="date"
                className="form-input"
                value={appointmentDate}
                onChange={(e) => { setAppointmentDate(e.target.value); setTimeSlot(''); }}
                min={todayStr}
                required
              />
            </div>

            {/* Step 3: Select Time Slot */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}><Clock size={15} /> Step 3 — Pick Available Slot *</label>
                {appointmentDate && counselorId && (
                  <button type="button" onClick={fetchSlots} className="btn btn-outline btn-sm">
                    <RefreshCw size={13} /> Refresh
                  </button>
                )}
              </div>

              {!appointmentDate || !counselorId ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', padding: '0.75rem', border: '1px dashed var(--gray-300)', borderRadius: 'var(--radius-sm)' }}>
                  Select a counselor and date to see available time slots.
                </p>
              ) : slotLoading ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>Loading availability...</p>
              ) : slotError ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--danger)' }}>{slotError}</p>
              ) : availabilityData?.dayOff ? (
                <p style={{ fontSize: '0.85rem', color: '#b45309', padding: '0.75rem', backgroundColor: 'var(--warning-light)', borderRadius: 'var(--radius-sm)', border: '1px solid #fde68a' }}>
                  {availabilityData.message}
                </p>
              ) : availabilityData?.availableSlots?.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--danger)', padding: '0.75rem', backgroundColor: '#fef2f2', borderRadius: 'var(--radius-sm)', border: '1px solid #fecaca' }}>
                  All slots are booked for this date. Please choose a different date.
                </p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', padding: '0.75rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--gray-50)' }}>
                  {availabilityData?.allSlots?.map(slot => (
                    <SlotButton key={slot} slot={slot} />
                  ))}
                </div>
              )}

              {timeSlot && (
                <p style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: '600', marginTop: '0.5rem' }}>
                  ✓ Selected slot: <strong>{timeSlot}</strong>
                </p>
              )}
            </div>

            {/* Step 4: Reason */}
            <div className="form-group">
              <label className="form-label">Step 4 — Reason for Consultation *</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={consultationReason}
                onChange={(e) => setConsultationReason(e.target.value)}
                placeholder="Describe your reason for genetic counseling, family history concerns, or specific symptoms..."
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={submitting || !timeSlot || !!success}
            >
              {submitting ? 'Submitting Request...' : 'Confirm Appointment Booking'}
            </button>
          </form>
        </div>

        {/* Counselor Info Card */}
        {selectedCounselor && (
          <div>
            <div className="card" style={{ backgroundColor: 'var(--primary-light)', border: '1px solid #bae6fd', marginBottom: '1rem' }}>
              <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--primary-hover)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={18} /> Dr. {selectedCounselor.user?.name}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--gray-700)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div><strong>Specialization:</strong> {selectedCounselor.specialization}</div>
                <div><Award size={13} style={{ display: 'inline', marginRight: '4px' }} />
                  <strong>Qualifications:</strong> {selectedCounselor.qualifications}
                </div>
                <div><strong>Experience:</strong> {selectedCounselor.experienceYears} years</div>
                <div style={{ marginTop: '0.4rem', color: 'var(--gray-600)', fontStyle: 'italic' }}>{selectedCounselor.bio}</div>
              </div>
            </div>

            {availabilityData && !availabilityData.dayOff && (
              <div className="card">
                <h4 style={{ fontWeight: '700', fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--gray-800)' }}>
                  Slot Availability Legend
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '16px', height: '16px', borderRadius: '3px', backgroundColor: 'var(--primary)', display: 'inline-block' }} />
                    <span>Selected slot</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '16px', height: '16px', borderRadius: '3px', border: '2px solid var(--gray-300)', backgroundColor: '#fff', display: 'inline-block' }} />
                    <span>Available slot</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '16px', height: '16px', borderRadius: '3px', backgroundColor: 'var(--gray-100)', display: 'inline-block' }} />
                    <span style={{ color: 'var(--gray-400)' }}>Booked / Unavailable</span>
                  </div>
                </div>
                <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-600)' }}>
                  <strong>{availabilityData.availableSlots?.length}</strong> of <strong>{availabilityData.allSlots?.length}</strong> slots available
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;
