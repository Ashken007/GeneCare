import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { Stethoscope, Plus, ShieldAlert, CheckCircle2, Search, RefreshCw, UserCheck, UserX } from 'lucide-react';

const AdminCounselors = () => {
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSpec, setFilterSpec] = useState('');

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: 'Oncology & Cancer Hereditary Risk',
    qualifications: 'Ph.D., CGC', experienceYears: 5, bio: '',
  });
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCounselors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/counselors');
      if (res.data.success) setCounselors(res.data.counselors);
    } catch (err) {
      console.error('Failed to load counselors', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCounselors(); }, [fetchCounselors]);

  // Unique specializations for filter dropdown
  const specializations = [...new Set(counselors.map(c => c.specialization).filter(Boolean))];

  // Client-side search + specialization filter
  const filtered = counselors.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      c.user?.name?.toLowerCase().includes(q) ||
      c.user?.email?.toLowerCase().includes(q) ||
      c.specialization?.toLowerCase().includes(q);
    const matchSpec = !filterSpec || c.specialization === filterSpec;
    return matchSearch && matchSpec;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await api.post('/admin/counselors', formData);
      if (res.data.success) {
        setSuccess('Genetic counselor account created successfully!');
        setIsModalOpen(false);
        setFormData({ name: '', email: '', password: '', phone: '', specialization: 'Oncology & Cancer Hereditary Risk', qualifications: '', experienceYears: 5, bio: '' });
        fetchCounselors();
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create counselor account.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading counselors directory...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Genetic Counselors Management</h1>
          <p className="page-subtitle">
            {filtered.length} of {counselors.length} registered counselors
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={fetchCounselors} className="btn btn-outline">
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={() => { setIsModalOpen(true); setFormError(''); }} className="btn btn-primary">
            <Plus size={18} /> Add New Counselor
          </button>
        </div>
      </div>

      {success && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          <CheckCircle2 size={18} /> {success}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by name, email or specialization..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '2.4rem' }}
          />
          <Search size={16} color="var(--gray-400)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
        <select
          className="form-select"
          style={{ width: '280px' }}
          value={filterSpec}
          onChange={e => setFilterSpec(e.target.value)}
        >
          <option value="">All Specializations</option>
          {specializations.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            <Stethoscope size={48} color="var(--gray-300)" style={{ marginBottom: '1rem' }} />
            <p>No counselors found{search ? ` matching "${search}"` : ''}.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Counselor Name</th>
                  <th>Specialization</th>
                  <th>Qualifications</th>
                  <th>Contact Email</th>
                  <th>Phone</th>
                  <th>Exp.</th>
                  <th>Available Days</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => (
                  <tr key={c._id}>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{idx + 1}</td>
                    <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>Dr. {c.user?.name}</td>
                    <td>
                      <span className="badge badge-confirmed" style={{ fontSize: '0.75rem', whiteSpace: 'normal', lineHeight: '1.3' }}>
                        {c.specialization}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{c.qualifications}</td>
                    <td style={{ fontSize: '0.85rem' }}>{c.user?.email}</td>
                    <td>{c.user?.phone || '—'}</td>
                    <td>{c.experienceYears} yrs</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--gray-600)' }}>
                      {c.availableDays?.join(', ') || '—'}
                    </td>
                    <td>
                      {c.user?.isActive !== false ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#047857', fontWeight: '600', fontSize: '0.8rem' }}>
                          <UserCheck size={13} /> Active
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#dc2626', fontWeight: '600', fontSize: '0.8rem' }}>
                          <UserX size={13} /> Inactive
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Counselor Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register New Genetic Counselor">
        {formError && (
          <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
            <ShieldAlert size={16} /> {formError}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input type="text" className="form-input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Sarah Jenkins" required />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" className="form-input" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="counselor@genecare.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Temporary Password *</label>
              <input type="password" className="form-input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Counselor@123" required />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="text" className="form-input" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Specialization</label>
              <input type="text" className="form-input" value={formData.specialization} onChange={e => setFormData({ ...formData, specialization: e.target.value })} />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Qualifications</label>
              <input type="text" className="form-input" value={formData.qualifications} onChange={e => setFormData({ ...formData, qualifications: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Years Experience</label>
              <input type="number" className="form-input" value={formData.experienceYears} onChange={e => setFormData({ ...formData, experienceYears: Number(e.target.value) })} min={0} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Bio / Profile Notes</label>
            <textarea className="form-textarea" rows={2} value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Counselor Profile'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCounselors;
