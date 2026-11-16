import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
      <h1 style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--primary)' }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--gray-500)', marginBottom: '2rem' }}>The requested route does not exist.</p>
      <Link to="/" className="btn btn-primary">Return Home</Link>
    </div>
  );
};

export default NotFound;
