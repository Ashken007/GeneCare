import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { Users, Plus, Trash2, Edit3, HeartPulse, Dna } from 'lucide-react';
import { Link } from 'react-router-dom';

const FamilyHistory = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    relationship: 'Father',
    gender: 'Male',
    age: '',
    livingStatus: 'Living',
    healthConditions: '',
    geneticConditions: '',
    notes: '',
  });

  const fetchMembers = async () => {
    try {
      const res = await api.get('/family-members/members');
      if (res.data.success) {
        setMembers(res.data.familyMembers);
      }
    } catch (err) {
      console.error('Failed to load family history', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleOpenModal = (member = null) => {
    if (member) {
      setEditingId(member._id);
      setFormData({
        name: member.name,
        relationship: member.relationship,
        gender: member.gender,
        age: member.age || '',
        livingStatus: member.livingStatus || 'Living',
        healthConditions: member.healthConditions ? member.healthConditions.join(', ') : '',
        geneticConditions: member.geneticConditions ? member.geneticConditions.join(', ') : '',
        notes: member.notes || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        relationship: 'Father',
        gender: 'Male',
        age: '',
        livingStatus: 'Living',
        healthConditions: '',
        geneticConditions: '',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/family-members/members/${editingId}`, formData);
      } else {
        await api.post('/family-members/members', formData);
      }
      setIsModalOpen(false);
      fetchMembers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this family member from your record?')) {
      try {
        await api.delete(`/family-members/members/${id}`);
        fetchMembers();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading family medical history...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Family Medical History</h1>
          <p className="page-subtitle">Digitally record biological relative health and genetic conditions</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/patient/family-tree" className="btn btn-outline">
            Interactive Family Tree
          </Link>
          <button onClick={() => handleOpenModal()} className="btn btn-primary">
            <Plus size={18} /> Add Family Member
          </button>
        </div>
      </div>

      <div className="card">
        {members.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No family members added yet. Click "Add Family Member" to begin.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Relative Name</th>
                  <th>Relationship</th>
                  <th>Gender & Age</th>
                  <th>Status</th>
                  <th>Health Conditions</th>
                  <th>Genetic Conditions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m._id}>
                    <td style={{ fontWeight: '600', color: 'var(--gray-900)' }}>{m.name}</td>
                    <td><span className="badge badge-confirmed">{m.relationship}</span></td>
                    <td>{m.gender} ({m.age ? `${m.age} yrs` : 'N/A'})</td>
                    <td>
                      <span className={`badge ${m.livingStatus === 'Living' ? 'badge-completed' : 'badge-cancelled'}`}>
                        {m.livingStatus}
                      </span>
                    </td>
                    <td>
                      {m.healthConditions?.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#b91c1c', fontSize: '0.85rem' }}>
                          <HeartPulse size={14} /> {m.healthConditions.join(', ')}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--gray-400)' }}>None reported</span>
                      )}
                    </td>
                    <td>
                      {m.geneticConditions?.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--primary)', fontWeight: '600', fontSize: '0.85rem' }}>
                          <Dna size={14} /> {m.geneticConditions.join(', ')}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--gray-400)' }}>None reported</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleOpenModal(m)} className="btn btn-outline btn-sm">
                          <Edit3 size={14} /> Edit
                        </button>
                        <button onClick={() => handleDelete(m._id)} className="btn btn-danger btn-sm">
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Family Member' : 'Add New Family Member'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name or Identifier *</label>
            <input
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Arthur Clark"
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Relationship *</label>
              <select
                className="form-select"
                value={formData.relationship}
                onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Grandfather">Grandfather</option>
                <option value="Grandmother">Grandmother</option>
                <option value="Uncle">Uncle</option>
                <option value="Aunt">Aunt</option>
                <option value="Cousin">Cousin</option>
                <option value="Child">Child</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Age</label>
              <input
                type="number"
                className="form-input"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="62"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Living Status</label>
              <select
                className="form-select"
                value={formData.livingStatus}
                onChange={(e) => setFormData({ ...formData, livingStatus: e.target.value })}
              >
                <option value="Living">Living</option>
                <option value="Deceased">Deceased</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Known Health Conditions (Comma separated)</label>
            <input
              type="text"
              className="form-input"
              value={formData.healthConditions}
              onChange={(e) => setFormData({ ...formData, healthConditions: e.target.value })}
              placeholder="e.g. Hypertension, Breast Cancer"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Known Genetic Conditions / Mutations (Comma separated)</label>
            <input
              type="text"
              className="form-input"
              value={formData.geneticConditions}
              onChange={(e) => setFormData({ ...formData, geneticConditions: e.target.value })}
              placeholder="e.g. BRCA1 Variant Carrier, Lynch Syndrome"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Additional Notes</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
            {editingId ? 'Save Family Member Changes' : 'Add Family Member to Record'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default FamilyHistory;
