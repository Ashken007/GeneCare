import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { FileText, Download, CheckCircle, Edit3 } from 'lucide-react';

const CounselorReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedReport, setSelectedReport] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Reviewed');
  const [counselorNotes, setCounselorNotes] = useState('');

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports/counselor/reviews');
      if (res.data.success) {
        setReports(res.data.reports);
      }
    } catch (err) {
      console.error('Failed to load reports needing review', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleReview = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;
    try {
      await api.put(`/reports/${selectedReport._id}/review`, {
        reviewStatus,
        counselorNotes,
      });
      setSelectedReport(null);
      fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = async (reportId, filename) => {
    try {
      const response = await api.get(`/reports/${reportId}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename || 'Report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download report document.');
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading reports review dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Genetic Reports Review Center</h1>
      <p className="page-subtitle">Inspect patient genomic test panels and provide clinical findings</p>

      <div className="card">
        {reports.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No genetic test reports submitted yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Report Title</th>
                  <th>Test Type</th>
                  <th>Submitted Date</th>
                  <th>Review Status</th>
                  <th>Clinical Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: '700', color: 'var(--gray-900)' }}>{r.patient?.user?.name}</td>
                    <td>{r.reportName}</td>
                    <td><span className="badge badge-pending">{r.testType}</span></td>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td><StatusBadge status={r.reviewStatus} /></td>
                    <td style={{ maxWidth: '240px', fontSize: '0.85rem' }}>{r.counselorNotes || <em style={{ color: 'var(--gray-400)' }}>Pending review</em>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => {
                            setSelectedReport(r);
                            setReviewStatus(r.reviewStatus || 'Reviewed');
                            setCounselorNotes(r.counselorNotes || '');
                          }}
                          className="btn btn-primary btn-sm"
                        >
                          <Edit3 size={14} /> Review
                        </button>
                        <button
                          onClick={() => handleDownload(r._id, r.originalFileName)}
                          className="btn btn-outline btn-sm"
                        >
                          <Download size={14} /> PDF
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

      {/* Review Modal */}
      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Record Report Clinical Evaluation">
        <form onSubmit={handleReview}>
          <div className="form-group">
            <label className="form-label">Review Status</label>
            <select className="form-select" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
              <option value="Reviewed">Reviewed</option>
              <option value="Under Review">Under Review</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Counselor Clinical Findings / Evaluation Notes *</label>
            <textarea
              className="form-textarea"
              rows={4}
              value={counselorNotes}
              onChange={(e) => setCounselorNotes(e.target.value)}
              placeholder="Record interpretation of genetic variant findings, pathogenic significance, and patient recommendations..."
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Clinical Review</button>
        </form>
      </Modal>
    </div>
  );
};

export default CounselorReports;
