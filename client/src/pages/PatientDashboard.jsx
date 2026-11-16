import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Calendar, FileText, Users, Clock, PlusCircle, Network, ArrowRight, Stethoscope } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [reportsCount, setReportsCount] = useState(0);
  const [membersCount, setMembersCount] = useState(0);
  const [followUps, setFollowUps] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [appRes, repRes, famRes, folRes] = await Promise.all([
          api.get('/appointments'),
          api.get('/reports'),
          api.get('/family-members/members'),
          api.get('/follow-ups'),
        ]);

        if (appRes.data.success) setAppointments(appRes.data.appointments);
        if (repRes.data.success) setReportsCount(repRes.data.count);
        if (famRes.data.success) setMembersCount(famRes.data.count);
        if (folRes.data.success) setFollowUps(folRes.data.followUps);
      } catch (err) {
        console.error('Failed to load dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const nextAppointment = appointments.find(a => a.status === 'Confirmed' || a.status === 'Pending');
  const upcomingFollowUp = followUps.find(f => f.status === 'Upcoming');

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p style={{ color: 'var(--gray-500)' }}>Loading your patient portal...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Welcome Hero Banner */}
      <div className="card" style={{
        backgroundColor: 'var(--primary)',
        color: '#ffffff',
        border: 'none',
        marginBottom: '2rem',
        padding: '2rem',
        backgroundImage: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
      }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>
          Welcome back, {user?.name}!
        </h1>
        <p style={{ fontSize: '0.95rem', opacity: 0.9, maxWidth: '700px' }}>
          Manage your genetic counseling consultations, record family medical history, upload test reports, and view personalized medical recommendations.
        </p>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <Link to="/patient/book-appointment" className="btn btn-secondary" style={{ border: 'none' }}>
            <PlusCircle size={18} /> Book Appointment
          </Link>
          <Link to="/patient/family-tree" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
            <Network size={18} /> View Family Tree
          </Link>
        </div>
      </div>

      {/* Dynamic Statistics Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Calendar size={24} />
          </div>
          <div>
            <div className="stat-val">{appointments.length}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-val">{reportsCount}</div>
            <div className="stat-label">Uploaded Reports</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: '#047857' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-val">{membersCount}</div>
            <div className="stat-label">Family Members</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: '#b45309' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-val">{followUps.filter(f => f.status === 'Upcoming').length}</div>
            <div className="stat-label">Upcoming Follow-Ups</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Next Appointment Card */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar size={18} color="var(--primary)" /> Next Scheduled Appointment
            </h2>
            <Link to="/patient/appointments" style={{ fontSize: '0.825rem', fontWeight: '600' }}>View All</Link>
          </div>

          {nextAppointment ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--gray-900)' }}>
                  Dr. {nextAppointment.counselor?.user?.name}
                </span>
                <StatusBadge status={nextAppointment.status} />
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                <strong>Date & Time:</strong> {new Date(nextAppointment.appointmentDate).toLocaleDateString()} at {nextAppointment.timeSlot}
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
                <strong>Reason:</strong> {nextAppointment.consultationReason}
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              No upcoming appointments scheduled.
              <div style={{ marginTop: '0.75rem' }}>
                <Link to="/patient/book-appointment" className="btn btn-primary btn-sm">Book Consultation</Link>
              </div>
            </div>
          )}
        </div>

        {/* Upcoming Follow-Up Card */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Clock size={18} color="var(--secondary)" /> Upcoming Follow-Up
            </h2>
            <Link to="/patient/follow-ups" style={{ fontSize: '0.825rem', fontWeight: '600' }}>View Schedule</Link>
          </div>

          {upcomingFollowUp ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--gray-900)' }}>
                  {new Date(upcomingFollowUp.followUpDate).toLocaleDateString()}
                </span>
                <StatusBadge status={upcomingFollowUp.status} />
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                <strong>Reason:</strong> {upcomingFollowUp.reason}
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                Assigned Counselor: Dr. {upcomingFollowUp.counselor?.user?.name}
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
              No pending follow-up consultations.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
