import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Users, Search, RefreshCw, UserCheck, UserX, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight } from 'lucide-react';

const PAGE_SIZE = 10;

const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [page, setPage] = useState(1);
  const [counselors, setCounselors] = useState([]);
  const [filterCounselor, setFilterCounselor] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterCounselor) params.counselorId = filterCounselor;
      const res = await api.get('/admin/patients', { params });
      if (res.data.success) {
        setPatients(res.data.patients);
        setPage(1);
      }
    } catch (err) {
      setError('Failed to load patient directory. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filterCounselor]);

  const fetchCounselors = useCallback(async () => {
    try {
      const res = await api.get('/counselors');
      if (res.data.success) setCounselors(res.data.counselors);
    } catch (_) {}
  }, []);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);
  useEffect(() => { fetchCounselors(); }, [fetchCounselors]);

  const handleToggleStatus = async (patient) => {
    const userId = patient.user?._id;
    if (!userId) return;
    try {
      const res = await api.put(`/admin/users/${userId}/toggle-status`);
      if (res.data.success) {
        // Optimistic update in local state
        setPatients(prev => prev.map(p =>
          p.user?._id === userId
            ? { ...p, user: { ...p.user, isActive: !p.user.isActive } }
            : p
        ));
        const name = patient.user?.name;
        const newStatus = !patient.user?.isActive ? 'activated' : 'deactivated';
        setToastMsg(`${name} account ${newStatus}.`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle account status.');
    }
  };

  // Client-side search and status filter
  const filtered = patients.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      p.user?.name?.toLowerCase().includes(q) ||
      p.user?.email?.toLowerCase().includes(q) ||
      p.user?.phone?.toLowerCase().includes(q);
    const matchStatus = !filterStatus ||
      (filterStatus === 'active' && p.user?.isActive !== false) ||
      (filterStatus === 'inactive' && p.user?.isActive === false);
    return matchSearch && matchStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading patient directory...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Patient Directory Registry</h1>
          <p className="page-subtitle">
            {filtered.length} of {patients.length} registered patients
          </p>
        </div>
        <button onClick={fetchPatients} className="btn btn-outline">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {toastMsg && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          {toastMsg}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ paddingLeft: '2.4rem' }}
          />
          <Search size={16} color="var(--gray-400)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <select
          className="form-select"
          style={{ width: '220px' }}
          value={filterCounselor}
          onChange={e => setFilterCounselor(e.target.value)}
        >
          <option value="">All Counselors</option>
          {counselors.map(c => (
            <option key={c._id} value={c._id}>Dr. {c.user?.name}</option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: '150px' }}
          value={filterStatus}
          onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="card">
        {paginated.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            <Users size={48} color="var(--gray-300)" style={{ marginBottom: '1rem' }} />
            <p>No patients found{search ? ` matching "${search}"` : ''}.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Patient Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Gender</th>
                    <th>Blood Group</th>
                    <th>Assigned Counselor</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((p, idx) => (
                    <tr key={p._id}>
                      <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>
                        {(page - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>{p.user?.name}</td>
                      <td style={{ fontSize: '0.875rem' }}>{p.user?.email}</td>
                      <td>{p.user?.phone || '—'}</td>
                      <td>{p.gender || '—'}</td>
                      <td>{p.bloodGroup || '—'}</td>
                      <td>
                        {p.assignedCounselor?.user?.name
                          ? `Dr. ${p.assignedCounselor.user.name}`
                          : <span style={{ color: 'var(--gray-400)' }}>Unassigned</span>}
                      </td>
                      <td>
                        {p.user?.isActive !== false ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#047857', fontWeight: '600', fontSize: '0.8rem' }}>
                            <UserCheck size={13} /> Active
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#dc2626', fontWeight: '600', fontSize: '0.8rem' }}>
                            <UserX size={13} /> Inactive
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                        {new Date(p.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleStatus(p)}
                          title={p.user?.isActive !== false ? 'Deactivate account' : 'Activate account'}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: p.user?.isActive !== false ? '#dc2626' : '#047857',
                            display: 'flex', alignItems: 'center', gap: '0.3rem',
                            fontSize: '0.8rem', fontWeight: '600', padding: '0.2rem 0',
                          }}
                        >
                          {p.user?.isActive !== false
                            ? <><ToggleRight size={16} /> Deactivate</>
                            : <><ToggleLeft size={16} /> Activate</>}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0 0', borderTop: '1px solid var(--gray-100)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                  Page {page} of {totalPages} ({filtered.length} patients)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn btn-outline btn-sm"
                  >
                    <ChevronLeft size={15} /> Prev
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn btn-outline btn-sm"
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPatients;
