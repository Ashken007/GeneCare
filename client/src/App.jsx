import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

// Public Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

// Patient Pages
import PatientDashboard from './pages/PatientDashboard';
import PatientProfile from './pages/PatientProfile';
import PatientAppointments from './pages/PatientAppointments';
import BookAppointment from './pages/BookAppointment';
import FamilyHistory from './pages/FamilyHistory';
import FamilyTreePage from './pages/FamilyTreePage';
import PatientReports from './pages/PatientReports';
import PatientConsultations from './pages/PatientConsultations';
import PatientFollowUps from './pages/PatientFollowUps';
import PatientNotifications from './pages/PatientNotifications';

// Counselor Pages
import CounselorDashboard from './pages/CounselorDashboard';
import CounselorPatients from './pages/CounselorPatients';
import CounselorPatientDetail from './pages/CounselorPatientDetail';
import CounselorAppointments from './pages/CounselorAppointments';
import CounselorReports from './pages/CounselorReports';
import CounselorConsultations from './pages/CounselorConsultations';
import CounselorFollowUps from './pages/CounselorFollowUps';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminPatients from './pages/AdminPatients';
import AdminCounselors from './pages/AdminCounselors';
import AdminAppointments from './pages/AdminAppointments';
import AdminUsers from './pages/AdminUsers';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Protected Patient Routes */}
          <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/patient/dashboard" element={<PatientDashboard />} />
              <Route path="/patient/profile" element={<PatientProfile />} />
              <Route path="/patient/appointments" element={<PatientAppointments />} />
              <Route path="/patient/book-appointment" element={<BookAppointment />} />
              <Route path="/patient/family-history" element={<FamilyHistory />} />
              <Route path="/patient/family-tree" element={<FamilyTreePage />} />
              <Route path="/patient/reports" element={<PatientReports />} />
              <Route path="/patient/consultations" element={<PatientConsultations />} />
              <Route path="/patient/follow-ups" element={<PatientFollowUps />} />
              <Route path="/patient/notifications" element={<PatientNotifications />} />
            </Route>
          </Route>

          {/* Protected Counselor Routes */}
          <Route element={<ProtectedRoute allowedRoles={['counselor']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/counselor/dashboard" element={<CounselorDashboard />} />
              <Route path="/counselor/patients" element={<CounselorPatients />} />
              <Route path="/counselor/patients/:id" element={<CounselorPatientDetail />} />
              <Route path="/counselor/appointments" element={<CounselorAppointments />} />
              <Route path="/counselor/reports" element={<CounselorReports />} />
              <Route path="/counselor/consultations" element={<CounselorConsultations />} />
              <Route path="/counselor/follow-ups" element={<CounselorFollowUps />} />
            </Route>
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/patients" element={<AdminPatients />} />
              <Route path="/admin/counselors" element={<AdminCounselors />} />
              <Route path="/admin/appointments" element={<AdminAppointments />} />
              <Route path="/admin/users" element={<AdminUsers />} />
            </Route>
          </Route>

          {/* Fallback 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
