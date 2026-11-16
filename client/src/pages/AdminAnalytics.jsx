import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/admin/analytics');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Generating analytics charts...</p>
      </div>
    );
  }

  const COLORS = ['#0284c7', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#14b8a6'];

  const legacyStatusDistribution = data?.statusDistribution || null;
  const appointmentStatusData = data?.charts?.appointmentStatusData ||
    (legacyStatusDistribution ? [
      { name: 'Confirmed', value: legacyStatusDistribution.Confirmed || 0 },
      { name: 'Pending', value: legacyStatusDistribution.Pending || 0 },
      { name: 'Completed', value: legacyStatusDistribution.Completed || 0 },
      { name: 'Cancelled', value: legacyStatusDistribution.Cancelled || 0 },
    ] : []);

  const monthlyData = data?.charts?.monthlyData || data?.monthlyTrends || [];
  const stats = data?.stats || {};

  const pieData = appointmentStatusData.length > 0
    ? appointmentStatusData.map(item => ({
        name: item.name || 'Unknown',
        value: Number(item.value || 0),
      }))
    : [{ name: 'No data', value: 1 }];

  const totalAppointments = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  return (
    <div className="page-wrapper">
      <h1 className="page-title">System Analytics & Clinical Insights</h1>
      <p className="page-subtitle">Visual overview of patient consultations, appointment trends, and report processing</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Patients</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>{stats.totalPatients || 0}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Counselors</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>{stats.totalCounselors || 0}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Appointments</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>{stats.totalAppointments || totalAppointments || 0}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Reports</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.35rem' }}>{stats.totalReports || 0}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Appointment Status Distribution</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => {
                    if (name === 'No data') return 'No data';
                    return `${name} ${(percent * 100).toFixed(0)}%`;
                  }}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'No data' ? '#e2e8f0' : COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}`, 'Count']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Monthly Consultation Volume</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={monthlyData.length ? monthlyData : [{ month: 'No data', appointments: 0, consultations: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="appointments" fill="#0284c7" name="Appointments" radius={[4, 4, 0, 0]} />
                <Bar dataKey="consultations" fill="#10b981" name="Consultations" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
