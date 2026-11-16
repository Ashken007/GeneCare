import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import FamilyTree from '../components/FamilyTree';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  User,
  Users,
  Network,
  FileText,
  Calendar,
  Stethoscope,
  Clock,
  Plus,
  Download,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const CounselorPatientDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form modals for adding consultation & follow-up
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  // Consultation form state
  const [mainConcern, setMainConcern] = useState('');
  const [assessment, setAssessment] = useState('');
  const [recommendationsStr, setRecommendationsStr] = useState('');
  const [counselorNotes, setCounselorNotes] = useState('');
  const [followUpRequired, setFollowUpRequired] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');

  // Follow-up form state
  const [folDate, setFolDate] = useState('');
  const [folReason, setFolReason] = useState('');

  // Report review modal
  const [selectedReport, setSelectedReport] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Reviewed');
  const [reportFindingNotes, setReportFindingNotes] = useState('');

  const fetchPatientDetail = async () => {
    try {
      const res = await api.get(`/counselors/patients/${id}`);
      if (res.data.success) {
        setPatientData(res.data);
      }
    } catch (err) {
      console.error('Failed to load patient clinical detail', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientDetail();
  }, [id]);

  const handleCreateConsultation = async (e) => {
    e.preventDefault();
    try {
      const recs = recommendationsStr.split('\n').filter(r => r.trim() !== '');
      await api.post('/consultations', {
        patientId: id,
        mainConcern,
        assessment,
        recommendations: recs,
        counselorNotes,
        followUpRequired,
        followUpDate: followUpRequired ? followUpDate : undefined,
      });

      setIsConsultModalOpen(false);
      setMainConcern('');
      setAssessment('');
      setRecommendationsStr('');
      setCounselorNotes('');
      fetchPatientDetail();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFollowUp = async (e) => {
    e.preventDefault();
    try {
      await api.post('/follow-ups', {
        patientId: id,
        followUpDate: folDate,
        reason: folReason,
      });

      setIsFollowUpModalOpen(false);
      setFolDate('');
      setFolReason('');
      fetchPatientDetail();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewReport = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;
    try {
      await api.put(`/reports/${selectedReport._id}/review`, {
        reviewStatus,
        counselorNotes: reportFindingNotes,
      });
      setSelectedReport(null);
      fetchPatientDetail();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadReport = async (reportId, filename) => {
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
        <p>Loading patient clinical file...</p>
      </div>
    );
  }

  if (!patientData || !patientData.patient) {
    return (
      <div className="page-wrapper">
        <p>Patient record not found.</p>
      </div>
    );
  }

  const { patient, familyMembers, treeData, reports, appointments, consultations, followUps } = patientData;

  const tabs = [
    { id: 'overview', label: 'Overview Profile', icon: User },
    { id: 'family', label: `Family History (${familyMembers.length})`, icon: Users },
    { id: 'tree', label: 'Pedigree Tree', icon: Network },
    { id: 'reports', label: `Reports (${reports.length})`, icon: FileText },
    { id: 'appointments', label: `Appointments (${appointments.length})`, icon: Calendar },
    { id: 'consultations', label: `Consultations (${consultations.length})`, icon: Stethoscope },
    { id: 'followups', label: `Follow-Ups (${followUps.length})`, icon: Clock },
  ];

  return (
    <div className="page-wrapper">
      {/* Patient Header Summary */}
      <div className="card" style={{ marginBottom: '1.5rem', backgroundColor: '#ffffff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--gray-900)' }}>
              {patient.user?.name}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--gray-500)', marginTop: '0.2rem' }}>
              Email: <code>{patient.user?.email}</code> &bull; Phone: {patient.user?.phone || 'N/A'} &bull; Gender: {patient.gender}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={() => setIsConsultModalOpen(true)} className="btn btn-primary">
              <Plus size={16} /> New Clinical Notes
            </button>
            <button onClick={() => setIsFollowUpModalOpen(true)} className="btn btn-secondary">
              <Plus size={16} /> Schedule Follow-Up
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid var(--gray-200)',
          marginTop: '1.5rem',
          overflowX: 'auto',
          paddingBottom: '2px',
        }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.6rem 1rem',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? '700' : '500',
                  color: isActive ? 'var(--primary)' : 'var(--gray-600)',
                  backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                  border: 'none',
                  borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
                  borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon size={16} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Patient Demographics & Medical Summary</h3>
          <div className="form-grid">
            <div><strong>Blood Group:</strong> {patient.bloodGroup || 'Not specified'}</div>
            <div><strong>Date of Birth:</strong> {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : 'N/A'}</div>
            <div><strong>Home Address:</strong> {patient.address || 'N/A'}</div>
            <div><strong>Emergency Contact:</strong> {patient.emergencyContactName ? `${patient.emergencyContactName} (${patient.emergencyContactPhone})` : 'N/A'}</div>
          </div>
        </div>
      )}

      {/* Tab 2: Family History */}
      {activeTab === 'family' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Biological Family History</h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Relative</th>
                  <th>Relationship</th>
                  <th>Gender & Age</th>
                  <th>Living Status</th>
                  <th>Health Conditions</th>
                  <th>Genetic Conditions</th>
                </tr>
              </thead>
              <tbody>
                {familyMembers.map((m) => (
                  <tr key={m._id}>
                    <td style={{ fontWeight: '600' }}>{m.name}</td>
                    <td><span className="badge badge-confirmed">{m.relationship}</span></td>
                    <td>{m.gender} ({m.age || 'N/A'})</td>
                    <td><span className={`badge ${m.livingStatus === 'Living' ? 'badge-completed' : 'badge-cancelled'}`}>{m.livingStatus}</span></td>
                    <td>{m.healthConditions?.join(', ') || 'None'}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: '600' }}>{m.geneticConditions?.join(', ') || 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Pedigree Tree */}
      {activeTab === 'tree' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Interactive Family Pedigree Canvas</h3>
          <FamilyTree initialNodes={treeData?.nodes || []} initialEdges={treeData?.edges || []} />
        </div>
      )}

      {/* Tab 4: Genetic Reports */}
      {activeTab === 'reports' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Uploaded Genomic Reports & Reviews</h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report Title</th>
                  <th>Test Type</th>
                  <th>Test Date</th>
                  <th>Review Status</th>
                  <th>Findings Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: '600' }}>{r.reportName}</td>
                    <td>{r.testType}</td>
                    <td>{new Date(r.testDate || r.createdAt).toLocaleDateString()}</td>
                    <td><StatusBadge status={r.reviewStatus} /></td>
                    <td style={{ maxWidth: '240px', fontSize: '0.85rem' }}>{r.counselorNotes || 'No notes'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button onClick={() => { setSelectedReport(r); setReviewStatus(r.reviewStatus); setReportFindingNotes(r.counselorNotes || ''); }} className="btn btn-primary btn-sm">
                          Review / Annotate
                        </button>
                        <button onClick={() => handleDownloadReport(r._id, r.originalFileName)} className="btn btn-outline btn-sm">
                          <Download size={14} /> PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Appointments */}
      {activeTab === 'appointments' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Appointment Booking Log</h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: '600' }}>{new Date(a.appointmentDate).toLocaleDateString()} at {a.timeSlot}</td>
                    <td>{a.consultationReason}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 6: Consultations */}
      {activeTab === 'consultations' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="card-title">Clinical Consultations & Notes</h3>
            <button onClick={() => setIsConsultModalOpen(true)} className="btn btn-primary btn-sm">
              <Plus size={14} /> Add Notes
            </button>
          </div>
          {consultations.map((c) => (
            <div key={c._id} style={{ padding: '1rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', backgroundColor: 'var(--gray-50)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>
                Recorded: {new Date(c.consultationDate).toLocaleDateString()}
              </div>
              <p><strong>Main Concern:</strong> {c.mainConcern}</p>
              <p style={{ marginTop: '0.5rem' }}><strong>Assessment:</strong> {c.assessment}</p>
              {c.recommendations?.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Recommendations:</strong>
                  <ul style={{ paddingLeft: '1.25rem', marginTop: '0.25rem' }}>
                    {c.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 7: Follow-Ups */}
      {activeTab === 'followups' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="card-title">Follow-Up Schedule</h3>
            <button onClick={() => setIsFollowUpModalOpen(true)} className="btn btn-secondary btn-sm">
              <Plus size={14} /> Schedule Follow-Up
            </button>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Follow-Up Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {followUps.map((f) => (
                  <tr key={f._id}>
                    <td style={{ fontWeight: '600' }}>{new Date(f.followUpDate).toLocaleDateString()}</td>
                    <td>{f.reason}</td>
                    <td><StatusBadge status={f.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Consultation Notes Modal */}
      <Modal isOpen={isConsultModalOpen} onClose={() => setIsConsultModalOpen(false)} title="Record New Clinical Consultation">
        <form onSubmit={handleCreateConsultation}>
          <div className="form-group">
            <label className="form-label">Main Patient Concern *</label>
            <input type="text" className="form-input" value={mainConcern} onChange={(e) => setMainConcern(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Counselor Assessment *</label>
            <textarea className="form-textarea" rows={3} value={assessment} onChange={(e) => setAssessment(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Recommendations & Guidance (One per line)</label>
            <textarea className="form-textarea" rows={3} value={recommendationsStr} onChange={(e) => setRecommendationsStr(e.target.value)} placeholder="e.g. Schedule annual MRI&#10;BRCA1 gene sequencing panel" />
          </div>
          <div className="form-group">
            <label className="form-label">Private Counselor Notes</label>
            <textarea className="form-textarea" rows={2} value={counselorNotes} onChange={(e) => setCounselorNotes(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Consultation Record</button>
        </form>
      </Modal>

      {/* New Follow-Up Modal */}
      <Modal isOpen={isFollowUpModalOpen} onClose={() => setIsFollowUpModalOpen(false)} title="Schedule Patient Follow-Up">
        <form onSubmit={handleCreateFollowUp}>
          <div className="form-group">
            <label className="form-label">Follow-Up Target Date *</label>
            <input type="date" className="form-input" value={folDate} onChange={(e) => setFolDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Reason / Objective *</label>
            <input type="text" className="form-input" value={folReason} onChange={(e) => setFolReason(e.target.value)} required placeholder="e.g. Review BRCA sequencing result details" />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>Schedule Follow-Up</button>
        </form>
      </Modal>

      {/* Review Report Modal */}
      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Review Genetic Report">
        <form onSubmit={handleReviewReport}>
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
            <label className="form-label">Counselor Clinical Findings / Evaluation Notes</label>
            <textarea className="form-textarea" rows={4} value={reportFindingNotes} onChange={(e) => setReportFindingNotes(e.target.value)} placeholder="Enter interpretation of variant findings, pathogenic risks, and patient advice..." required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Report Evaluation</button>
        </form>
      </Modal>
    </div>
  );
};

export default CounselorPatientDetail;
