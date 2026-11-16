import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FolderGit2, Shield } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--gray-50)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
    }}>
      <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            backgroundColor: 'var(--primary)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <FolderGit2 size={24} />
          </div>
          <span style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--gray-900)', letterSpacing: '-0.5px' }}>
            Gene<span style={{ color: 'var(--primary)' }}>Care</span>
          </span>
        </Link>
        <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
          Secure Genetic Counseling & Management Platform
        </p>
      </div>

      <div style={{
        width: '100%',
        maxWidth: '460px',
        backgroundColor: '#ffffff',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--gray-200)',
        boxShadow: 'var(--shadow-md)',
        padding: '2rem',
      }}>
        <Outlet />
      </div>

      <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--gray-400)', textAlign: 'center', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Shield size={14} /> Encrypted & Authenticated Medical Portal Prototype
      </div>
    </div>
  );
};

export default AuthLayout;
