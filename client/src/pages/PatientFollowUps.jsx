import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { Clock, Calendar, Stethoscope } from 'lucide-react';

const PatientFollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFollowUps = async () => {
      try {
        const res = await api.get('/follow-ups');
        if (res.data.success) {
          setFollowUps(res.data.followUps);
        }
      } catch (err) {
        console.error('Failed to load follow-ups', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFollowUps();
  }, []);

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading follow-up schedules...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Follow-Up Schedule</h1>
      <p className="page-subtitle">Track future follow-up consultations recommended by your counselor</p>

      <div className="card">
        {followUps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No follow-ups scheduled at this time.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Follow-Up Date</th>
                  <th>Reason / Clinical Purpose</th>
                  <th>Counselor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {followUps.map((f) => (
                  <tr key={f._id}>
                    <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>
                      {new Date(f.followUpDate).toLocaleDateString()}
                    </td>
                    <td style={{ maxWidth: '300px' }}>{f.reason}</td>
                    <td>Dr. {f.counselor?.user?.name}</td>
                    <td><StatusBadge status={f.status} /></td>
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

export default PatientFollowUps;
