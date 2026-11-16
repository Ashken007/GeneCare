import React from 'react';
import { Link } from 'react-router-dom';
import { FolderGit2, ShieldCheck, Calendar, Network, FileText, Stethoscope, ArrowRight, UserCheck } from 'lucide-react';

const Landing = () => {
  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header */}
      <header style={{
        borderBottom: '1px solid var(--gray-200)',
        padding: '1rem 3rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: 'var(--primary)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <FolderGit2 size={24} />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--gray-900)' }}>
            Gene<span style={{ color: 'var(--primary)' }}>Care</span>
          </span>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/login" className="btn btn-outline">Log In</Link>
          <Link to="/register" className="btn btn-primary">Patient Registration</Link>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        padding: '5rem 2rem',
        textAlign: 'center',
        backgroundColor: 'var(--gray-50)',
        borderBottom: '1px solid var(--gray-200)',
      }}>
        <div style={{ maxWidth: '850px', margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.85rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary-hover)',
            fontSize: '0.85rem',
            fontWeight: '700',
            marginBottom: '1.5rem',
          }}>
            <ShieldCheck size={16} /> College Major Academic Project Prototype
          </div>

          <h1 style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--gray-900)', lineHeight: 1.15, marginBottom: '1.25rem' }}>
            Secure Genetic Counseling Management System
          </h1>

          <p style={{ fontSize: '1.15rem', color: 'var(--gray-600)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
            A centralized, web-based healthcare management platform connecting patients, genetic counselors, and administrators. Seamlessly manage appointments, family history, genetic test reports, and follow-up care.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
              Launch Demonstration Portal <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn btn-secondary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
              Create Patient Account
            </Link>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.8rem', fontWeight: '800', marginBottom: '2.5rem', color: 'var(--gray-900)' }}>
          Core System Capabilities
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
          <div className="card" style={{ textAlign: 'left' }}>
            <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', marginBottom: '1rem' }}>
              <Calendar size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Smart Scheduling</h3>
            <p style={{ color: 'var(--gray-600)', fontSize: '0.9rem' }}>
              Conflict-free appointment booking with real-time counselor slot availability and double-booking prevention.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'left' }}>
            <div className="stat-icon" style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)', marginBottom: '1rem' }}>
              <Network size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Interactive Family Tree</h3>
            <p style={{ color: 'var(--gray-600)', fontSize: '0.9rem' }}>
              Dynamic pedigree tree rendering driven directly by patient medical records stored in MongoDB.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'left' }}>
            <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: '#047857', marginBottom: '1rem' }}>
              <FileText size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Secure Genetic Reports</h3>
            <p style={{ color: 'var(--gray-600)', fontSize: '0.9rem' }}>
              Protected PDF and image uploads with role-based document access control and counselor reviews.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'left' }}>
            <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: '#b45309', marginBottom: '1rem' }}>
              <Stethoscope size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Counseling Workflows</h3>
            <p style={{ color: 'var(--gray-600)', fontSize: '0.9rem' }}>
              Clinical consultation records, risk assessment notes, personalized recommendations, and date-based follow-ups.
            </p>
          </div>
        </div>
      </section>

      {/* Demo Credentials Box */}
      <section style={{ backgroundColor: 'var(--gray-50)', padding: '3rem 2rem', borderTop: '1px solid var(--gray-200)', marginTop: 'auto' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1rem' }}>Demonstration Credentials for Review</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', textAlign: 'left' }}>
            <div style={{ padding: '1rem', background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)' }}>
              <strong style={{ color: 'var(--primary)' }}>System Admin</strong>
              <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Email: <code>admin@genecare.com</code></div>
              <div style={{ fontSize: '0.85rem' }}>Pass: <code>Admin@123</code></div>
            </div>
            <div style={{ padding: '1rem', background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)' }}>
              <strong style={{ color: 'var(--secondary)' }}>Genetic Counselor</strong>
              <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Email: <code>sarah.jenkins@genecare.com</code></div>
              <div style={{ fontSize: '0.85rem' }}>Pass: <code>Counselor@123</code></div>
            </div>
            <div style={{ padding: '1rem', background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)' }}>
              <strong style={{ color: '#047857' }}>Patient Account</strong>
              <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Email: <code>patient1@genecare.com</code></div>
              <div style={{ fontSize: '0.85rem' }}>Pass: <code>Patient@123</code></div>
            </div>
          </div>
        </div>
      </section>

      <footer style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--gray-500)', borderTop: '1px solid var(--gray-200)' }}>
        GeneCare Genetic Counseling Management System &copy; 2026. Built with MERN Stack.
      </footer>
    </div>
  );
};

export default Landing;
