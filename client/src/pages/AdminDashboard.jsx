import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Shield, Users, Stethoscope, Calendar, FileText, BarChart3, PlusCircle, UserCheck } from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading Admin Overview...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Admin Banner */}
      <div className="card" style={{
        backgroundColor: 'var(--gray-900)',
        color: '#ffffff',
        border: 'none',
        marginBottom: '2rem',
        padding: '2rem',
        backgroundImage: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>
              GeneCare Administrative Control Center
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--gray-400)' }}>
              System Administration & Analytics Portal &bull; Welcome back, {user?.name}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/admin/analytics" className="btn btn-primary">
              <BarChart3 size={18} /> View Analytics Charts
            </Link>
            <Link to="/admin/counselors" className="btn btn-secondary">
              <PlusCircle size={18} /> Add Genetic Counselor
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalPatients || 0}</div>
            <div className="stat-label">Registered Patients</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)' }}>
            <Stethoscope size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalCounselors || 0}</div>
            <div className="stat-label">Active Counselors</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: '#b45309' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalAppointments || 0}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: '#047857' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalReports || 0}</div>
            <div className="stat-label">Genetic Reports Stored</div>
          </div>
        </div>
      </div>

      {/* Quick Access Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <Shield size={18} color="var(--primary)" /> System Administration Quick Links
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/admin/counselors" className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
              <span>Manage Counselors Directory</span> <Stethoscope size={16} />
            </Link>
            <Link to="/admin/patients" className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
              <span>Manage Patients Registry</span> <Users size={16} />
            </Link>
            <Link to="/admin/appointments" className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
              <span>View All System Appointments</span> <Calendar size={16} />
            </Link>
            <Link to="/admin/users" className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
              <span>Manage User Authentication Accounts</span> <UserCheck size={16} />
            </Link>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            <BarChart3 size={18} color="var(--secondary)" /> System Status Summary
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
            Database connection is active, role security guards are operational, and Multer file upload service is ready.
          </p>
          <div style={{ padding: '0.85rem', backgroundColor: 'var(--gray-100)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
            <div><strong>Environment:</strong> Node.js + Express + MongoDB</div>
            <div><strong>Total Users:</strong> {stats?.totalUsers || 0}</div>
            <div><strong>Pending Bookings:</strong> {stats?.pendingAppointments || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
