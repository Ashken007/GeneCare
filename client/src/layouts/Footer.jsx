import React from 'react';

const Footer = () => {
  return (
    <footer style={{
      borderTop: '1px solid var(--gray-200)',
      backgroundColor: '#ffffff',
      padding: '1.25rem 2rem',
      textAlign: 'center',
      fontSize: '0.8rem',
      color: 'var(--gray-500)',
      marginTop: 'auto',
    }}>
      GeneCare Genetic Counseling Management System &copy; {new Date().getFullYear()} &bull; Major Academic Project Demonstration Prototype
    </footer>
  );
};

export default Footer;
