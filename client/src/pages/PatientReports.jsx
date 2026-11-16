import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { FileText, Upload, Download, Eye, Plus, ShieldAlert, CheckCircle2 } from 'lucide-react';

const PatientReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [reportName, setReportName] = useState('');
  const [testType, setTestType] = useState('NGS Panel');
  const [laboratory, setLaboratory] = useState('');
  const [testDate, setTestDate] = useState('');
  const [file, setFile] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports');
      if (res.data.success) {
        setReports(res.data.reports);
      }
    } catch (err) {
      console.error('Failed to load reports', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF or image file to upload.');
      return;
    }

    setError('');
    setSuccess('');
    setUploading(true);

    const formData = new FormData();
    formData.append('reportName', reportName);
    formData.append('testType', testType);
    formData.append('laboratory', laboratory);
    if (testDate) formData.append('testDate', testDate);
    formData.append('reportFile', file);

    try {
      const res = await api.post('/reports/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setSuccess('Genetic test report uploaded successfully!');
        setIsModalOpen(false);
        setReportName('');
        setFile(null);
        fetchReports();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload report file.');
    } finally {
      setUploading(false);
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
      link.setAttribute('download', filename || 'Genetic_Report.pdf');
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
        <p>Loading genetic test reports...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Genetic Test Reports</h1>
          <p className="page-subtitle">Upload and view genomic lab results and counselor reviews</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Upload size={18} /> Upload New Report
        </button>
      </div>

      {success && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          <CheckCircle2 size={18} /> {success}
        </div>
      )}

      <div className="card">
        {reports.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            No genetic reports uploaded yet. Click "Upload New Report" to submit a document.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report Title</th>
                  <th>Test Type</th>
                  <th>Laboratory</th>
                  <th>Test Date</th>
                  <th>Review Status</th>
                  <th>Counselor Findings</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: '600', color: 'var(--gray-900)' }}>{r.reportName}</td>
                    <td><span className="badge badge-pending">{r.testType}</span></td>
                    <td>{r.laboratory || 'N/A'}</td>
                    <td>{new Date(r.testDate || r.createdAt).toLocaleDateString()}</td>
                    <td><StatusBadge status={r.reviewStatus} /></td>
                    <td style={{ maxWidth: '280px', fontSize: '0.85rem' }}>
                      {r.counselorNotes || <em style={{ color: 'var(--gray-400)' }}>Pending counselor evaluation</em>}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDownload(r._id, r.originalFileName)}
                        className="btn btn-outline btn-sm"
                      >
                        <Download size={14} /> Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload Genetic Test Report Document"
      >
        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
            <ShieldAlert size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleUpload}>
          <div className="form-group">
            <label className="form-label">Report Name / Title *</label>
            <input
              type="text"
              className="form-input"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              placeholder="e.g. NextGen 32-Gene Hereditary Cancer Panel"
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Test Type</label>
              <select
                className="form-select"
                value={testType}
                onChange={(e) => setTestType(e.target.value)}
              >
                <option value="NGS 32-Gene Panel">NGS 32-Gene Panel</option>
                <option value="BRCA1/BRCA2 Sequencing">BRCA1/BRCA2 Sequencing</option>
                <option value="Karyotype & Chromosomal Array">Karyotype & Chromosomal Array</option>
                <option value="Whole Exome Sequencing">Whole Exome Sequencing</option>
                <option value="Carrier Screening Panel">Carrier Screening Panel</option>
                <option value="Other Diagnostic Test">Other Diagnostic Test</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Laboratory Name</label>
              <input
                type="text"
                className="form-input"
                value={laboratory}
                onChange={(e) => setLaboratory(e.target.value)}
                placeholder="GeneCare Diagnostic Genomics"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Test / Report Date</label>
            <input
              type="date"
              className="form-input"
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Select PDF or Image File *</label>
            <input
              type="file"
              className="form-input"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files[0])}
              required
            />
            <small style={{ color: 'var(--gray-500)', marginTop: '0.25rem', display: 'block' }}>
              Accepted formats: PDF, PNG, JPG (Max size: 10MB)
            </small>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={uploading}>
            {uploading ? 'Uploading File...' : 'Upload Report File'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default PatientReports;
