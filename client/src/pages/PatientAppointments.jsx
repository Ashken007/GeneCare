import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { Calendar, PlusCircle, XCircle, RefreshCw, Clock, CheckCircle2, Edit, ShieldAlert } from 'lucide-react';

const FINAL_STATUSES = ['Completed', 'Cancelled', 'Rejected'];
const CANCELLABLE = ['Pending', 'Confirmed', 'Reschedule Requested'];
const RESCHEDULABLE = ['Pending', 'Confirmed'];

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  // Cancel modal state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Reschedule modal state
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [rescheduleSlots, setRescheduleSlots] = useState([]);
  const [slotLoading, setSlotLoading] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  // Detail modal
  const [detailAppt, setDetailAppt] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/appointments');
      if (res.data.success) setAppointments(res.data.appointments);
    } catch (err) {
      console.error('Failed to load appointments', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  // Load available slots when reschedule date changes
  useEffect(() => {
    if (!rescheduleTarget || !newDate) { setRescheduleSlots([]); return; }
    const fetchSlots = async () => {
      setSlotLoading(true);
      setNewSlot('');
      try {
        const res = await api.get('/appointments/availability', {
          params: { counselorId: rescheduleTarget.counselor?._id, date: newDate },
        });
        if (res.data.success) {
          // Exclude current slot from "booked" so patient can keep same slot
          setRescheduleSlots(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSlotLoading(false);
      }
    };
    fetchSlots();
  }, [rescheduleTarget, newDate]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setActionError('');
    try {
      await api.delete(`/appointments/${cancelTarget._id}`, { data: { cancelReason } });
      setCancelTarget(null);
      setCancelReason('');
      fetchAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel appointment.');
    } finally {
      setCancelling(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!newSlot) { setActionError('Please select a new time slot.'); return; }
    setRescheduling(true);
    setActionError('');
    try {
      await api.put(`/appointments/${rescheduleTarget._id}/reschedule-request`, {
        newDate,
        newSlot,
      });
      setRescheduleTarget(null);
      setNewDate('');
      setNewSlot('');
      fetchAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to submit reschedule request.');
    } finally {
      setRescheduling(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading your appointments...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">Track consultation bookings, statuses, and manage scheduling</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={fetchAppointments} className="btn btn-outline">
            <RefreshCw size={16} /> Refresh
          </button>
          <Link to="/patient/book-appointment" className="btn btn-primary">
            <PlusCircle size={18} /> Book New Appointment
          </Link>
        </div>
      </div>

      <div className="card">
        {appointments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            <Calendar size={48} color="var(--gray-300)" style={{ marginBottom: '1rem' }} />
            <p>No appointments booked yet.</p>
            <Link to="/patient/book-appointment" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Book Your First Appointment
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Counselor</th>
                  <th>Specialization</th>
                  <th>Date &amp; Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: '600', color: 'var(--gray-900)' }}>
                      Dr. {a.counselor?.user?.name}
                    </td>
                    <td>{a.counselor?.specialization || 'Genetic Counseling'}</td>
                    <td>
                      <div>{new Date(a.appointmentDate).toLocaleDateString('en-IN')}</div>
                      <small style={{ color: 'var(--gray-500)' }}><Clock size={11} /> {a.timeSlot}</small>
                    </td>
                    <td style={{ maxWidth: '220px', fontSize: '0.875rem' }}>{a.consultationReason}</td>
                    <td>
                      <StatusBadge status={a.status} />
                      {a.status === 'Reschedule Requested' && a.rescheduleRequest?.requestedDate && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--gray-500)', marginTop: '0.2rem' }}>
                          Req. {new Date(a.rescheduleRequest.requestedDate).toLocaleDateString('en-IN')} {a.rescheduleRequest.requestedSlot}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {/* View Detail */}
                        <button onClick={() => setDetailAppt(a)} className="btn btn-outline btn-sm">
                          View
                        </button>

                        {/* Reschedule */}
                        {RESCHEDULABLE.includes(a.status) && (
                          <button
                            onClick={() => { setRescheduleTarget(a); setNewDate(''); setNewSlot(''); setActionError(''); }}
                            className="btn btn-secondary btn-sm"
                          >
                            <Edit size={13} /> Reschedule
                          </button>
                        )}

                        {/* Cancel */}
                        {CANCELLABLE.includes(a.status) && (
                          <button
                            onClick={() => { setCancelTarget(a); setCancelReason(''); setActionError(''); }}
                            className="btn btn-danger btn-sm"
                          >
                            <XCircle size={13} /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Cancel Confirmation Modal ── */}
      <Modal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel Appointment">
        {actionError && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}><ShieldAlert size={15} /> {actionError}</div>}
        <p style={{ marginBottom: '1rem', color: 'var(--gray-700)' }}>
          Are you sure you want to cancel your appointment with <strong>Dr. {cancelTarget?.counselor?.user?.name}</strong> on{' '}
          <strong>{cancelTarget && new Date(cancelTarget.appointmentDate).toLocaleDateString('en-IN')}</strong> at{' '}
          <strong>{cancelTarget?.timeSlot}</strong>?
        </p>
        <div className="form-group">
          <label className="form-label">Cancellation Reason (optional)</label>
          <textarea
            className="form-textarea"
            rows={2}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="e.g. Schedule conflict, feeling better, etc."
          />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button onClick={() => setCancelTarget(null)} className="btn btn-outline" style={{ flex: 1 }}>Keep Appointment</button>
          <button onClick={handleCancel} disabled={cancelling} className="btn btn-danger" style={{ flex: 1 }}>
            {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
          </button>
        </div>
      </Modal>

      {/* ── Reschedule Request Modal ── */}
      <Modal isOpen={!!rescheduleTarget} onClose={() => { setRescheduleTarget(null); setActionError(''); }} title="Request Appointment Reschedule">
        {actionError && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}><ShieldAlert size={15} /> {actionError}</div>}
        <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
          Current appointment: <strong>{rescheduleTarget && new Date(rescheduleTarget.appointmentDate).toLocaleDateString('en-IN')}</strong> at <strong>{rescheduleTarget?.timeSlot}</strong>
        </p>
        <form onSubmit={handleRescheduleSubmit}>
          <div className="form-group">
            <label className="form-label">New Preferred Date *</label>
            <input
              type="date"
              className="form-input"
              value={newDate}
              min={todayStr}
              onChange={(e) => setNewDate(e.target.value)}
              required
            />
          </div>

          {newDate && (
            <div className="form-group">
              <label className="form-label">Select Available Slot *</label>
              {slotLoading ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>Loading slots...</p>
              ) : rescheduleSlots.dayOff ? (
                <p style={{ fontSize: '0.85rem', color: '#b45309' }}>{rescheduleSlots.message}</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {(rescheduleSlots.allSlots || []).map(slot => {
                    const isBooked = rescheduleSlots.bookedSlots?.includes(slot);
                    const isSelected = newSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => !isBooked && setNewSlot(slot)}
                        style={{
                          padding: '0.4rem 0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          border: `2px solid ${isSelected ? 'var(--primary)' : isBooked ? 'var(--gray-200)' : 'var(--gray-300)'}`,
                          backgroundColor: isSelected ? 'var(--primary)' : isBooked ? 'var(--gray-100)' : '#fff',
                          color: isSelected ? '#fff' : isBooked ? 'var(--gray-400)' : 'var(--gray-800)',
                          fontSize: '0.82rem',
                          cursor: isBooked ? 'not-allowed' : 'pointer',
                          textDecoration: isBooked ? 'line-through' : 'none',
                        }}
                      >
                        {slot}
                      </button>
                    );
                  })}
                  {rescheduleSlots.allSlots?.length === 0 && (
                    <p style={{ fontSize: '0.84rem', color: 'var(--danger)' }}>No slots available on this date.</p>
                  )}
                </div>
              )}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={rescheduling || !newSlot}>
            {rescheduling ? 'Submitting...' : 'Submit Reschedule Request'}
          </button>
        </form>
        <p style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: '0.75rem' }}>
          Your current appointment is kept until the counselor approves the new slot.
        </p>
      </Modal>

      {/* ── Detail Modal ── */}
      <Modal isOpen={!!detailAppt} onClose={() => setDetailAppt(null)} title="Appointment Details">
        {detailAppt && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
            <div><strong>Counselor:</strong> Dr. {detailAppt.counselor?.user?.name}</div>
            <div><strong>Specialization:</strong> {detailAppt.counselor?.specialization}</div>
            <div><strong>Date:</strong> {new Date(detailAppt.appointmentDate).toLocaleDateString('en-IN')}</div>
            <div><strong>Time Slot:</strong> {detailAppt.timeSlot}</div>
            <div><strong>Reason:</strong> {detailAppt.consultationReason}</div>
            <div><strong>Status:</strong> <StatusBadge status={detailAppt.status} /></div>
            {detailAppt.counselorNotes && <div><strong>Counselor Notes:</strong> {detailAppt.counselorNotes}</div>}
            {detailAppt.cancelReason && <div><strong>Cancellation Reason:</strong> {detailAppt.cancelReason}</div>}
            {detailAppt.rescheduleRequest?.requestedDate && (
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem' }}>
                <strong>Reschedule Request:</strong> {new Date(detailAppt.rescheduleRequest.requestedDate).toLocaleDateString('en-IN')} at {detailAppt.rescheduleRequest.requestedSlot}
                <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: '0.2rem' }}>
                  Requested by {detailAppt.rescheduleRequest.requestedBy}
                </div>
              </div>
            )}
            <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
              Booked on {new Date(detailAppt.createdAt).toLocaleDateString('en-IN')}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientAppointments;
