import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

export default function DoctorLoginPage() {
  const { token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (token && role === 'doctor') {
    return <Navigate to="/doctor" replace />;
  }

  const handleDoctorSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await apiRequest('/auth/doctor-login', {
        method: 'POST',
        body: {
          email: email.trim(),
          password,
        },
      });
      const userObj = res.user || { email: email.trim(), role: 'doctor' };
      login(userObj, res.token);
      navigate('/doctor');
    } catch (err) {
      setError(err.message || 'Doctor authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-wrapper" style={{ marginTop: '1rem' }}>
      <div className="hero-panel">
        <div>
          <span className="hero-kicker">Doctor &amp; Specialist Console</span>
          <h1>Dedicated Clinical Sign-In for MediSlot Doctors.</h1>
          <p>
            Manage daily patient queues, advance visit stages from check-in to completion, and
            update real-time specialist availability with instant cache invalidation.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '0.7rem' }}>
          <div className="hero-slider-card" style={{ padding: '0.9rem 1.1rem' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Role-Verified Access</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>
                Patient credentials are blocked at `/api/v1/auth/doctor-login` (403).
              </div>
            </div>
          </div>
          <div className="hero-slider-card" style={{ padding: '0.9rem 1.1rem' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Live Queue &amp; Availability</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>
                View total &amp; remaining patients and toggle consultation status anytime.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card elevated-card">
        <span className="section-kicker">Doctor Portal</span>
        <h2 className="page-title" style={{ fontSize: '1.55rem' }}>
          Doctor Sign In
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          Sign in with your clinic doctor account to open the consultation console.
        </p>

        {token && role !== 'doctor' && (
          <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
            You are currently signed in as a <strong>{role}</strong>.{' '}
            <button
              type="button"
              onClick={logout}
              style={{
                background: 'transparent',
                border: 0,
                color: 'inherit',
                fontWeight: 800,
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Sign out first
            </button>{' '}
            or sign in below to switch to a doctor account.
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleDoctorSignIn} className="form-grid">
          <div className="field">
            <label htmlFor="doctor-email">Doctor Email</label>
            <input
              id="doctor-email"
              type="email"
              className="input"
              placeholder="doctor@medislot.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="doctor-password">Password</label>
            <input
              id="doctor-password"
              type="password"
              className="input"
              placeholder="Enter doctor password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ marginTop: '0.3rem' }}
          >
            {submitting ? 'Verifying Doctor Access…' : 'Sign In to Doctor Panel'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.35rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <span>Booking an appointment as a patient?</span>
          <Link to="/" style={{ color: 'var(--teal-700)', fontWeight: 700, textDecoration: 'none' }}>
            ← Patient Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}
