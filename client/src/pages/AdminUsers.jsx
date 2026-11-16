import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Shield, UserCheck, UserX, Search, RefreshCw, Users } from 'lucide-react';

const ROLE_COLORS = {
  admin:     { bg: '#fef3c7', color: '#92400e', label: 'Admin' },
  counselor: { bg: '#e0f2fe', color: '#0369a1', label: 'Counselor' },
  patient:   { bg: '#f0fdf4', color: '#166534', label: 'Patient' },
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterRole) params.role = filterRole;
      const res = await api.get('/admin/users', { params });
      if (res.data.success) setUsers(res.data.users);
    } catch (err) {
      setError('Failed to load user accounts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filterRole]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleStatus = async (user) => {
    if (user.role === 'admin') return; // never deactivate admin
    try {
      const res = await api.put(`/admin/users/${user._id}/toggle-status`);
      if (res.data.success) {
        setUsers(prev => prev.map(u =>
          u._id === user._id ? { ...u, isActive: !u.isActive } : u
        ));
        const newStatus = user.isActive ? 'deactivated' : 'activated';
        setToastMsg(`${user.name}'s account ${newStatus}.`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle account status.');
    }
  };

  // Client-side search + status filter
  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q);
    const matchStatus = !filterStatus ||
      (filterStatus === 'active' && u.isActive) ||
      (filterStatus === 'inactive' && !u.isActive);
    return matchSearch && matchStatus;
  });

  // Role counts
  const countByRole = { admin: 0, counselor: 0, patient: 0 };
  users.forEach(u => { if (countByRole[u.role] !== undefined) countByRole[u.role]++; });

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading user accounts...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">User Account Administration</h1>
          <p className="page-subtitle">
            {filtered.length} of {users.length} system accounts
          </p>
        </div>
        <button onClick={fetchUsers} className="btn btn-outline">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
      {toastMsg && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{toastMsg}</div>}

      {/* Role Summary Cards */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { role: '', label: 'All Users', count: users.length,            color: '#6366f1', bg: '#eef2ff' },
          { role: 'admin',     label: 'Admins',     count: countByRole.admin,     color: '#92400e', bg: '#fef3c7' },
          { role: 'counselor', label: 'Counselors', count: countByRole.counselor, color: '#0369a1', bg: '#e0f2fe' },
          { role: 'patient',   label: 'Patients',   count: countByRole.patient,   color: '#166534', bg: '#f0fdf4' },
        ].map(s => (
          <div
            key={s.label}
            onClick={() => setFilterRole(filterRole === s.role && s.role !== '' ? '' : s.role)}
            style={{
              flex: '1', minWidth: '90px', padding: '0.85rem 1rem',
              background: filterRole === s.role ? s.color : s.bg,
              color: filterRole === s.role ? '#fff' : s.color,
              borderRadius: '12px', cursor: 'pointer',
              textAlign: 'center', fontWeight: '700', transition: 'all 0.2s',
              border: `2px solid ${filterRole === s.role ? s.color : 'transparent'}`,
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
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.4rem' }}
          />
          <Search size={16} color="var(--gray-400)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <select className="form-select" style={{ width: '170px' }} value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="counselor">Counselor</option>
          <option value="patient">Patient</option>
        </select>

        <select className="form-select" style={{ width: '150px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            <Users size={48} color="var(--gray-300)" style={{ marginBottom: '1rem' }} />
            <p>No accounts found{search ? ` matching "${search}"` : ''}.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Account Status</th>
                  <th>Registered</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, idx) => {
                  const roleStyle = ROLE_COLORS[u.role] || {};
                  return (
                    <tr key={u._id}>
                      <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{idx + 1}</td>
                      <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>{u.name}</td>
                      <td style={{ fontSize: '0.875rem' }}>{u.email}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.2rem 0.7rem',
                          borderRadius: '999px',
                          background: roleStyle.bg,
                          color: roleStyle.color,
                          fontWeight: '700',
                          fontSize: '0.75rem',
                          textTransform: 'capitalize',
                        }}>
                          {u.role === 'admin' && <Shield size={11} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} />}
                          {u.role}
                        </span>
                      </td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        {u.isActive ? (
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
                        {new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        {u.role !== 'admin' ? (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`btn ${u.isActive ? 'btn-danger' : 'btn-primary'} btn-sm`}
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            {u.isActive
                              ? <><UserX size={13} /> Deactivate</>
                              : <><UserCheck size={13} /> Activate</>}
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
