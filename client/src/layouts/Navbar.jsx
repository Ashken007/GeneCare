import React from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import { User, ShieldCheck } from 'lucide-react';

const Navbar = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <header style={{
      height: '64px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid var(--gray-200)',
      padding: '0 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 900,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShieldCheck size={18} color="var(--primary)" />
        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--gray-600)' }}>
          Secure Genetic Counseling Platform
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <NotificationDropdown />

        <div style={{
          height: '24px',
          width: '1px',
          backgroundColor: 'var(--gray-200)'
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary-hover)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '700',
            fontSize: '0.85rem'
          }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--gray-800)' }}>
              {user.name}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--gray-500)', textTransform: 'capitalize' }}>
              Role: <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{user.role}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
