import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Stethoscope, Plus, User } from 'lucide-react';
import Modal from '../components/Modal';

const CounselorConsultations = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const res = await api.get('/consultations');
        if (res.data.success) {
          setConsultations(res.data.consultations);
        }
      } catch (err) {
        console.error('Failed to load consultations', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConsultations();
  }, []);

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading clinical consultation records...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Clinical Consultations Directory</h1>
      <p className="page-subtitle">Master log of clinical findings, assessments, and recommendations</p>

      <div className="card">
        {consultations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No clinical consultations recorded yet. Open a patient's clinical file to add notes.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Consultation Date</th>
                  <th>Main Concern</th>
                  <th>Clinical Assessment</th>
                  <th>Action Plan Items</th>
                </tr>
              </thead>
              <tbody>
                {consultations.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>
                      {c.patient?.user?.name}
                    </td>
                    <td>{new Date(c.consultationDate).toLocaleDateString()}</td>
                    <td style={{ maxWidth: '240px' }}>{c.mainConcern}</td>
                    <td style={{ maxWidth: '280px' }}>{c.assessment}</td>
                    <td>
                      {c.recommendations?.length > 0 ? (
                        <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.825rem' }}>
                          {c.recommendations.map((r, idx) => <li key={idx}>{r}</li>)}
                        </ul>
                      ) : (
                        <span style={{ color: 'var(--gray-400)' }}>None</span>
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

export default CounselorConsultations;
