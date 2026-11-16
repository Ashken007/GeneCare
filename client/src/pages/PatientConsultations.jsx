import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Stethoscope, CheckCircle2, AlertCircle, FileText } from 'lucide-react';

const PatientConsultations = () => {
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
        <p>Loading clinical consultation history...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Clinical Consultations & Recommendations</h1>
      <p className="page-subtitle">View clinical findings and guidance recorded by your genetic counselor</p>

      {consultations.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
          No consultation records shared yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {consultations.map((c) => (
            <div key={c._id} className="card">
              <div className="card-header">
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--gray-900)' }}>
                    Session with Dr. {c.counselor?.user?.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                    Specialization: {c.counselor?.specialization} &bull; Date: {new Date(c.consultationDate).toLocaleDateString()}
                  </div>
                </div>
                <span className="badge badge-completed">Recorded</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
                <div>
                  <strong style={{ color: 'var(--gray-800)' }}>Main Patient Concern:</strong>
                  <p style={{ color: 'var(--gray-600)', marginTop: '0.25rem' }}>{c.mainConcern}</p>
                </div>

                <div>
                  <strong style={{ color: 'var(--gray-800)' }}>Counselor Clinical Assessment:</strong>
                  <p style={{ color: 'var(--gray-600)', marginTop: '0.25rem' }}>{c.assessment}</p>
                </div>

                {c.recommendations?.length > 0 && (
                  <div style={{
                    padding: '1rem',
                    backgroundColor: 'var(--primary-light)',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: '4px solid var(--primary)',
                  }}>
                    <strong style={{ color: 'var(--primary-hover)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                      <CheckCircle2 size={16} /> Counselor Recommendations & Action Plan
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--gray-700)' }}>
                      {c.recommendations.map((rec, idx) => (
                        <li key={idx} style={{ marginBottom: '0.25rem' }}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientConsultations;
