import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Key, Mail, ShieldAlert, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        const role = res.user.role;
        if (role === 'patient') navigate('/patient/dashboard');
        else if (role === 'counselor') navigate('/counselor/dashboard');
        else if (role === 'admin') navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--gray-900)', marginBottom: '0.25rem' }}>
        Sign In to GeneCare
      </h2>
      <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '1.5rem' }}>
        Access your role-based portal
      </p>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
          <ShieldAlert size={18} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <div style={{ position: 'relative' }}>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. patient1@genecare.com"
              required
              style={{ paddingLeft: '2.5rem' }}
            />
            <Mail size={16} color="var(--gray-400)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{ paddingLeft: '2.5rem' }}
            />
            <Key size={16} color="var(--gray-400)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
          {loading ? 'Authenticating...' : <><LogIn size={18} /> Sign In</>}
        </button>
      </form>

      {/* Quick Demo Credentials Assistant */}
      <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--gray-200)' }}>
        <div style={{ fontSize: '0.775rem', fontWeight: '700', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.75rem' }}>
          Review Quick Login Shortcuts
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start', fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
            onClick={() => handleQuickLogin('patient1@genecare.com', 'Patient@123')}
          >
            <CheckCircle2 size={14} color="var(--primary)" /> Demo Patient (Emily Clark)
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start', fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
            onClick={() => handleQuickLogin('sarah.jenkins@genecare.com', 'Counselor@123')}
          >
            <CheckCircle2 size={14} color="var(--secondary)" /> Demo Counselor (Dr. Sarah)
          </button>
          <button
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start', fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
            onClick={() => handleQuickLogin('admin@genecare.com', 'Admin@123')}
          >
            <CheckCircle2 size={14} color="#047857" /> Demo Administrator
          </button>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--gray-600)' }}>
        Don't have a patient account? <Link to="/register" style={{ fontWeight: '600' }}>Register here</Link>
      </div>
    </div>
  );
};

export default Login;
