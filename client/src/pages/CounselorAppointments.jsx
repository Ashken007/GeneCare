import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  Calendar, CheckCircle2, XCircle, Clock, Edit,
  ShieldAlert, RefreshCw, User, MessageSquare
} from 'lucide-react';

const CounselorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Status update with optional notes
  const [actionTarget, setActionTarget] = useState(null); // { appt, targetStatus }
  const [counselorNotes, setCounselorNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  // Counselor-side reschedule modal
  const [rescheduleAppt, setRescheduleAppt] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('10:00 AM');
  const [slotOptions, setSlotOptions] = useState([]);
  const [slotLoading, setSlotLoading] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/counselors/appointments');
      if (res.data.success) setAppointments(res.data.appointments);
    } catch (err) {
      console.error('Failed to load counselor appointments', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  // Load slots when date changes for reschedule
  useEffect(() => {
    if (!rescheduleAppt || !newDate) { setSlotOptions([]); return; }
    const fetch = async () => {
      setSlotLoading(true);
      try {
        const res = await api.get('/appointments/availability', {
          params: { counselorId: rescheduleAppt.counselor?._id, date: newDate },
        });
        if (res.data.success) setSlotOptions(res.data);
      } catch (_) {}
      finally { setSlotLoading(false); }
    };
    fetch();
  }, [rescheduleAppt, newDate]);

  const confirmAction = async () => {
    if (!actionTarget) return;
    setProcessing(true);
    setActionError('');
    try {
      await api.put(`/appointments/${actionTarget.appt._id}/status`, {
        status: actionTarget.targetStatus,
        counselorNotes,
      });
      setActionSuccess(`Appointment ${actionTarget.targetStatus.toLowerCase()} successfully.`);
      setActionTarget(null);
      setCounselorNotes('');
      fetchAppointments();
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!newSlot) { setActionError('Please select a time slot.'); return; }
    setRescheduling(true);
    setActionError('');
    try {
      await api.put(`/appointments/${rescheduleAppt._id}/status`, {
        status: 'Confirmed',
        newDate,
        newSlot,
      });
      setRescheduleAppt(null);
      setNewDate('');
      fetchAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Reschedule failed. The slot may have been taken.');
    } finally {
      setRescheduling(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading appointment requests...</p>
      </div>
    );
  }

  const pending = appointments.filter(a => a.status === 'Pending');
  const rescheduleRequested = appointments.filter(a => a.status === 'Reschedule Requested');
  const others = appointments.filter(a => !['Pending', 'Reschedule Requested'].includes(a.status));

  const AppointmentRow = ({ a }) => (
    <tr key={a._id}>
      <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>
        <div>{a.patient?.user?.name}</div>
        <small style={{ color: 'var(--gray-500)', fontWeight: '400' }}>{a.patient?.user?.email}</small>
      </td>
      <td>
        <div>{new Date(a.appointmentDate).toLocaleDateString('en-IN')}</div>
        <small style={{ color: 'var(--gray-500)' }}><Clock size={11} /> {a.timeSlot}</small>
      </td>
      <td style={{ maxWidth: '220px', fontSize: '0.875rem' }}>{a.consultationReason}</td>
      <td>
        <StatusBadge status={a.status} />
        {a.status === 'Reschedule Requested' && a.rescheduleRequest?.requestedDate && (
          <div style={{ fontSize: '0.72rem', color: 'var(--primary)', marginTop: '0.25rem', fontWeight: '600' }}>
            Req: {new Date(a.rescheduleRequest.requestedDate).toLocaleDateString('en-IN')} {a.rescheduleRequest.requestedSlot}
          </div>
        )}
      </td>
      <td>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {/* Pending actions */}
          {a.status === 'Pending' && (
            <>
              <button
                onClick={() => { setActionTarget({ appt: a, targetStatus: 'Confirmed' }); setCounselorNotes(''); setActionError(''); }}
                className="btn btn-primary btn-sm"
              >
                <CheckCircle2 size={13} /> Confirm
              </button>
              <button
                onClick={() => { setActionTarget({ appt: a, targetStatus: 'Rejected' }); setCounselorNotes(''); setActionError(''); }}
                className="btn btn-danger btn-sm"
              >
                <XCircle size={13} /> Reject
              </button>
            </>
          )}

          {/* Reschedule request — approve or reject */}
          {a.status === 'Reschedule Requested' && (
            <>
              <button
                onClick={() => { setActionTarget({ appt: a, targetStatus: 'Confirmed' }); setCounselorNotes(''); setActionError(''); }}
                className="btn btn-primary btn-sm"
              >
                <CheckCircle2 size={13} /> Approve Reschedule
              </button>
              <button
                onClick={() => { setActionTarget({ appt: a, targetStatus: 'Rejected' }); setCounselorNotes(''); setActionError(''); }}
                className="btn btn-danger btn-sm"
              >
                <XCircle size={13} /> Reject
              </button>
            </>
          )}

          {/* Confirmed actions */}
          {a.status === 'Confirmed' && (
            <button
              onClick={() => { setActionTarget({ appt: a, targetStatus: 'Completed' }); setCounselorNotes(''); setActionError(''); }}
              className="btn btn-secondary btn-sm"
            >
              <CheckCircle2 size={13} /> Mark Completed
            </button>
          )}

          {/* Counselor reschedule */}
          {['Pending', 'Confirmed', 'Reschedule Requested'].includes(a.status) && (
            <button
              onClick={() => { setRescheduleAppt(a); setNewDate(''); setNewSlot(''); setActionError(''); }}
              className="btn btn-outline btn-sm"
            >
              <Edit size={13} /> Reschedule
            </button>
          )}
        </div>
      </td>
    </tr>
  );

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Appointment Requests Management</h1>
          <p className="page-subtitle">Confirm, reschedule, or complete patient consultation requests</p>
        </div>
        <button onClick={fetchAppointments} className="btn btn-outline">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {actionSuccess && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          <CheckCircle2 size={16} /> {actionSuccess}
        </div>
      )}

      {/* Urgent: Pending Requests */}
      {pending.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid #fde68a' }}>
          <h3 style={{ color: '#b45309', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} /> Pending Requests ({pending.length})
          </h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Date &amp; Time</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{pending.map(a => <AppointmentRow key={a._id} a={a} />)}</tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reschedule Requests */}
      {rescheduleRequested.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid #bae6fd' }}>
          <h3 style={{ color: 'var(--primary)', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Edit size={18} /> Reschedule Requests ({rescheduleRequested.length})
          </h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Date &amp; Time</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{rescheduleRequested.map(a => <AppointmentRow key={a._id} a={a} />)}</tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Other Appointments */}
      <div className="card">
        <h3 style={{ fontWeight: '700', marginBottom: '1rem', color: 'var(--gray-800)' }}>
          All Appointments ({appointments.length})
        </h3>
        {appointments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No appointments yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Date &amp; Time</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{appointments.map(a => <AppointmentRow key={a._id} a={a} />)}</tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Confirm Action Modal ── */}
      <Modal
        isOpen={!!actionTarget}
        onClose={() => setActionTarget(null)}
        title={`${actionTarget?.targetStatus === 'Confirmed' && actionTarget?.appt?.status === 'Reschedule Requested' ? 'Approve Reschedule Request' : actionTarget?.targetStatus} Appointment`}
      >
        {actionError && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}><ShieldAlert size={15} /> {actionError}</div>}
        {actionTarget && (
          <>
            <p style={{ color: 'var(--gray-700)', marginBottom: '1rem', fontSize: '0.9rem' }}>
              Patient: <strong>{actionTarget.appt.patient?.user?.name}</strong><br />
              Date: <strong>{new Date(actionTarget.appt.appointmentDate).toLocaleDateString('en-IN')}</strong> at <strong>{actionTarget.appt.timeSlot}</strong>
              {actionTarget.appt.status === 'Reschedule Requested' && actionTarget.appt.rescheduleRequest?.requestedDate && (
                <><br />
                  <span style={{ color: 'var(--primary)' }}>
                    Requested new: <strong>{new Date(actionTarget.appt.rescheduleRequest.requestedDate).toLocaleDateString('en-IN')}</strong> at <strong>{actionTarget.appt.rescheduleRequest.requestedSlot}</strong>
                  </span>
                </>
              )}
            </p>
            <div className="form-group">
              <label className="form-label"><MessageSquare size={14} /> Notes / Reason (optional)</label>
              <textarea
                className="form-textarea"
                rows={2}
                value={counselorNotes}
                onChange={(e) => setCounselorNotes(e.target.value)}
                placeholder={actionTarget.targetStatus === 'Rejected' ? 'Reason for rejection...' : 'Optional clinical notes...'}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => setActionTarget(null)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
              <button
                onClick={confirmAction}
                disabled={processing}
                className={`btn ${actionTarget.targetStatus === 'Rejected' ? 'btn-danger' : 'btn-primary'}`}
                style={{ flex: 1 }}
              >
                {processing ? 'Processing...' : `Confirm ${actionTarget.targetStatus}`}
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* ── Counselor Reschedule Modal ── */}
      <Modal isOpen={!!rescheduleAppt} onClose={() => { setRescheduleAppt(null); setActionError(''); }} title="Reschedule Appointment">
        {actionError && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}><ShieldAlert size={15} /> {actionError}</div>}
        <form onSubmit={handleReschedule}>
          <div className="form-group">
            <label className="form-label">New Appointment Date *</label>
            <input
              type="date"
              className="form-input"
              value={newDate}
              min={todayStr}
              onChange={(e) => { setNewDate(e.target.value); setNewSlot(''); }}
              required
            />
          </div>

          {newDate && (
            <div className="form-group">
              <label className="form-label">Select New Time Slot *</label>
              {slotLoading ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>Loading slots...</p>
              ) : slotOptions.dayOff ? (
                <p style={{ fontSize: '0.85rem', color: '#b45309' }}>{slotOptions.message}</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {(slotOptions.allSlots || []).map(slot => {
                    const isBooked = slotOptions.bookedSlots?.includes(slot) &&
                      !(slot === rescheduleAppt?.timeSlot && newDate === rescheduleAppt?.appointmentDate?.split('T')[0]);
                    const isSelected = newSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => !isBooked && setNewSlot(slot)}
                        style={{
                          padding: '0.4rem 0.7rem',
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
                </div>
              )}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={rescheduling || !newSlot}>
            {rescheduling ? 'Rescheduling...' : 'Confirm Reschedule'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default CounselorAppointments;
