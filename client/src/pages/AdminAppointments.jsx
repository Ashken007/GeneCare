import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { Calendar, Search, RefreshCw, Filter } from 'lucide-react';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected', 'Reschedule Requested'];

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCounselor, setFilterCounselor] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterCounselor) params.counselorId = filterCounselor;
      const res = await api.get('/admin/appointments', { params });
      if (res.data.success) setAppointments(res.data.appointments);
    } catch (err) {
      setError('Failed to load appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterCounselor]);

  const fetchCounselors = useCallback(async () => {
    try {
      const res = await api.get('/admin/counselors');
      if (res.data.success) setCounselors(res.data.counselors);
    } catch (_) {}
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);
  useEffect(() => { fetchCounselors(); }, [fetchCounselors]);

  // Client-side search
  const filtered = search
    ? appointments.filter(a => {
        const q = search.toLowerCase();
        return (
          a.patient?.user?.name?.toLowerCase().includes(q) ||
          a.counselor?.user?.name?.toLowerCase().includes(q) ||
          a.consultationReason?.toLowerCase().includes(q) ||
          a.status?.toLowerCase().includes(q)
        );
      })
    : appointments;

  // Status summary counts
  const counts = {};
  appointments.forEach(a => { counts[a.status] = (counts[a.status] || 0) + 1; });

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading appointment records...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">System Appointments Directory</h1>
          <p className="page-subtitle">
            {filtered.length} of {appointments.length} appointments
            {filterStatus && ` · filtered by "${filterStatus}"`}
          </p>
        </div>
        <button onClick={fetchAppointments} className="btn btn-outline">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>{error}</div>}

      {/* Status Summary Cards */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { label: 'Total', count: appointments.length, color: '#6366f1', bg: '#eef2ff' },
          { label: 'Pending', count: counts['Pending'] || 0, color: '#d97706', bg: '#fffbeb' },
          { label: 'Confirmed', count: counts['Confirmed'] || 0, color: '#0284c7', bg: '#e0f2fe' },
          { label: 'Completed', count: counts['Completed'] || 0, color: '#16a34a', bg: '#f0fdf4' },
          { label: 'Cancelled', count: counts['Cancelled'] || 0, color: '#dc2626', bg: '#fef2f2' },
        ].map(s => (
          <div
            key={s.label}
            onClick={() => setFilterStatus(filterStatus === s.label && s.label !== 'Total' ? '' : (s.label === 'Total' ? '' : s.label))}
            style={{
              flex: '1', minWidth: '90px', padding: '0.85rem 1rem',
              background: filterStatus === s.label ? s.color : s.bg,
              color: filterStatus === s.label ? '#fff' : s.color,
              borderRadius: '12px', cursor: 'pointer',
              textAlign: 'center', fontWeight: '700', transition: 'all 0.2s',
              border: `2px solid ${filterStatus === s.label ? s.color : 'transparent'}`,
            }}
          >
            <div style={{ fontSize: '1.5rem', lineHeight: 1 }}>{s.count}</div>
            <div style={{ fontSize: '0.75rem', marginTop: '0.2rem', opacity: 0.9 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search patient, counselor, or reason..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.4rem' }}
          />
          <Search size={16} color="var(--gray-400)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <select className="form-select" style={{ width: '200px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select className="form-select" style={{ width: '220px' }} value={filterCounselor} onChange={e => setFilterCounselor(e.target.value)}>
          <option value="">All Counselors</option>
          {counselors.map(c => (
            <option key={c._id} value={c._id}>Dr. {c.user?.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            <Calendar size={48} color="var(--gray-300)" style={{ marginBottom: '1rem' }} />
            <p>No appointments found{search ? ` matching "${search}"` : ''}.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient</th>
                  <th>Assigned Counselor</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Consultation Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, idx) => (
                  <tr key={a._id}>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--gray-900)' }}>
                        {a.patient?.user?.name || '—'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                        {a.patient?.user?.email}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600' }}>
                        {a.counselor?.user?.name ? `Dr. ${a.counselor.user.name}` : '—'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                        {a.counselor?.specialization}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {new Date(a.appointmentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.875rem' }}>{a.timeSlot}</td>
                    <td style={{ maxWidth: '240px', fontSize: '0.85rem', color: 'var(--gray-600)', lineHeight: '1.4' }}>
                      {a.consultationReason?.length > 80
                        ? `${a.consultationReason.substring(0, 80)}…`
                        : a.consultationReason || '—'}
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAppointments;
