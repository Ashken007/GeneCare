import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  User,
  Calendar,
  PlusCircle,
  Users,
  Network,
  FileText,
  FileCheck,
  Clock,
  Bell,
  BarChart3,
  Shield,
  Stethoscope,
  LogOut,
  FolderGit2
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  if (!user) return null;

  const role = user.role;

  const patientLinks = [
    { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/patient/profile', label: 'My Profile', icon: User },
    { to: '/patient/appointments', label: 'My Appointments', icon: Calendar },
    { to: '/patient/book-appointment', label: 'Book Appointment', icon: PlusCircle },
    { to: '/patient/family-history', label: 'Family Medical History', icon: Users },
    { to: '/patient/family-tree', label: 'Interactive Family Tree', icon: Network },
    { to: '/patient/reports', label: 'Genetic Test Reports', icon: FileText },
    { to: '/patient/consultations', label: 'Consultations & Notes', icon: Stethoscope },
    { to: '/patient/follow-ups', label: 'Follow-Up Schedule', icon: Clock },
    { to: '/patient/notifications', label: 'Notifications', icon: Bell },
  ];

  const counselorLinks = [
    { to: '/counselor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/counselor/patients', label: 'Assigned Patients', icon: Users },
    { to: '/counselor/appointments', label: 'Appointment Requests', icon: Calendar },
    { to: '/counselor/reports', label: 'Report Reviews', icon: FileCheck },
    { to: '/counselor/consultations', label: 'Clinical Consultations', icon: Stethoscope },
    { to: '/counselor/follow-ups', label: 'Follow-Up Tracking', icon: Clock },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/analytics', label: 'System Analytics', icon: BarChart3 },
    { to: '/admin/patients', label: 'Patient Directory', icon: Users },
    { to: '/admin/counselors', label: 'Manage Counselors', icon: Stethoscope },
    { to: '/admin/appointments', label: 'All Appointments', icon: Calendar },
    { to: '/admin/users', label: 'User Accounts', icon: Shield },
  ];

  let links = patientLinks;
  if (role === 'counselor') links = counselorLinks;
  if (role === 'admin') links = adminLinks;

  return (
    <aside style={{
      width: '260px',
      backgroundColor: '#ffffff',
      borderRight: '1px solid var(--gray-200)',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid var(--gray-200)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          backgroundColor: 'var(--primary)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold'
        }}>
          <FolderGit2 size={22} />
        </div>
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--gray-900)', letterSpacing: '-0.5px' }}>
            Gene<span style={{ color: 'var(--primary)' }}>Care</span>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>
            Genetic Counseling System
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
        <div style={{
          padding: '0.5rem 0.75rem',
          fontSize: '0.725rem',
          fontWeight: '700',
          color: 'var(--gray-400)',
          textTransform: 'uppercase',
          letterSpacing: '0.8px'
        }}>
          {role} Menu
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.to} style={{ marginBottom: '0.25rem' }}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.875rem',
                    fontWeight: isActive ? '600' : '500',
                    color: isActive ? 'var(--primary)' : 'var(--gray-600)',
                    backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  })}
                >
                  <Icon size={18} />
                  <span>{link.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer / User Badge */}
      <div style={{ padding: '1rem', borderTop: '1px solid var(--gray-200)', backgroundColor: 'var(--gray-50)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '600',
            fontSize: '0.9rem'
          }}>
            {user.name.charAt(0)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--gray-800)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.name}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'capitalize' }}>
              {user.role} Account
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="btn btn-outline"
          style={{ width: '100%', fontSize: '0.8rem', padding: '0.4rem' }}
        >
          <LogOut size={14} /> Log Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
