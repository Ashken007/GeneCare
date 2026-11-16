import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { Clock, CheckCircle, Calendar } from 'lucide-react';

const CounselorFollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowUps = async () => {
    try {
      const res = await api.get('/follow-ups/counselor/list');
      if (res.data.success) {
        setFollowUps(res.data.followUps);
      }
    } catch (err) {
      console.error('Failed to load counselor follow-ups', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const handleComplete = async (id) => {
    try {
      await api.put(`/follow-ups/${id}`, { status: 'Completed' });
      fetchFollowUps();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading follow-up tracking schedule...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Follow-Up Case Tracking</h1>
      <p className="page-subtitle">Monitor scheduled clinical check-ins and update case statuses</p>

      <div className="card">
        {followUps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No follow-ups currently scheduled.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Target Follow-Up Date</th>
                  <th>Reason / Clinical Objective</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {followUps.map((f) => (
                  <tr key={f._id}>
                    <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>
                      {f.patient?.user?.name}
                    </td>
                    <td>{new Date(f.followUpDate).toLocaleDateString()}</td>
                    <td style={{ maxWidth: '300px' }}>{f.reason}</td>
                    <td><StatusBadge status={f.status} /></td>
                    <td>
                      {f.status === 'Upcoming' && (
                        <button
                          onClick={() => handleComplete(f._id)}
                          className="btn btn-secondary btn-sm"
                        >
                          <CheckCircle size={14} /> Mark Completed
                        </button>
                      )}
                    </td>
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

export default CounselorFollowUps;
