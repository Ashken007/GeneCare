import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, Calendar, FileCheck, Clock, Stethoscope, ArrowRight } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

const CounselorDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [reports, setReports] = useState([]);
  const [followUps, setFollowUps] = useState([]);

  useEffect(() => {
    const fetchCounselorData = async () => {
      try {
        const [patRes, appRes, repRes, folRes] = await Promise.all([
          api.get('/counselors/patients'),
          api.get('/counselors/appointments'),
          api.get('/reports/counselor/reviews'),
          api.get('/follow-ups/counselor/list'),
        ]);

        if (patRes.data.success) setPatients(patRes.data.patients);
        if (appRes.data.success) setAppointments(appRes.data.appointments);
        if (repRes.data.success) setReports(repRes.data.reports);
        if (folRes.data.success) setFollowUps(folRes.data.followUps);
      } catch (err) {
        console.error('Failed to load counselor dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCounselorData();
  }, []);

  const pendingAppointments = appointments.filter(a => a.status === 'Pending');
  const pendingReports = reports.filter(r => r.reviewStatus === 'Under Review');
  const upcomingFollowUps = followUps.filter(f => f.status === 'Upcoming');

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading Counselor Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Hero Welcome */}
      <div className="card" style={{
        backgroundColor: 'var(--secondary)',
        color: '#ffffff',
        border: 'none',
        marginBottom: '2rem',
        padding: '2rem',
        backgroundImage: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
      }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>
          Welcome, Dr. {user?.name}!
        </h1>
        <p style={{ fontSize: '0.95rem', opacity: 0.9 }}>
          Genetic Counseling Clinical Dashboard &bull; Manage assigned patients, review genomic lab panels, and issue personalized risk assessments.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-val">{patients.length}</div>
            <div className="stat-label">Assigned Patients</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: '#b45309' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div className="stat-val">{pendingAppointments.length}</div>
            <div className="stat-label">Pending Bookings</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <FileCheck size={24} />
          </div>
          <div>
            <div className="stat-val">{pendingReports.length}</div>
            <div className="stat-label">Reports Needing Review</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: '#047857' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-val">{upcomingFollowUps.length}</div>
            <div className="stat-label">Active Follow-Up Cases</div>
          </div>
        </div>
      </div>

      {/* Pending Tasks & Appointment Requests */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {/* Pending Appointments */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar size={18} color="var(--warning)" /> Pending Appointment Requests
            </h2>
            <Link to="/counselor/appointments" style={{ fontSize: '0.825rem', fontWeight: '600' }}>Manage All</Link>
          </div>

          {pendingAppointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              No pending requests.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingAppointments.slice(0, 4).map((a) => (
                <div key={a._id} style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)', backgroundColor: 'var(--gray-50)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', fontSize: '0.9rem' }}>
                    <span>{a.patient?.user?.name}</span>
                    <span style={{ color: 'var(--primary)' }}>{a.timeSlot}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: '0.25rem' }}>
                    Date: {new Date(a.appointmentDate).toLocaleDateString()}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                    Reason: {a.consultationReason}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assigned Patients Quick List */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Users size={18} color="var(--secondary)" /> Recent Assigned Patients
            </h2>
            <Link to="/counselor/patients" style={{ fontSize: '0.825rem', fontWeight: '600' }}>View Directory</Link>
          </div>

          {patients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              No assigned patients yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {patients.slice(0, 4).map((p) => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--gray-900)' }}>
                      {p.user?.name}
                    </div>
                    <div style={{ fontSize: '0.775rem', color: 'var(--gray-500)' }}>
                      Gender: {p.gender} &bull; Blood Group: {p.bloodGroup || 'N/A'}
                    </div>
                  </div>
                  <Link to={`/counselor/patients/${p._id}`} className="btn btn-outline btn-sm">
                    Open Clinical File <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CounselorDashboard;
