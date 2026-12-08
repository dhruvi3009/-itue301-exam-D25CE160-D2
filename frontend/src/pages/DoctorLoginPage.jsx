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

  const isStaff = role === 'doctor' || role === 'admin';

  if (token && isStaff) {
    return <Navigate to="/doctor" replace />;
  }

  const handleConsoleSignIn = async (e) => {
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
      const userObj = res.user || { email: email.trim(), role: 'admin' };
      login(userObj, res.token);
      navigate('/doctor');
    } catch (err) {
      setError(err.message || 'Clinic console authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-wrapper page-enter" style={{ marginTop: '1rem' }}>
      <div className="hero-panel">
        <div>
          <span className="hero-kicker">Third-Entity Clinic Operations</span>
          <h1>Centralized Doctor Availability, Slots &amp; Patient Queue Control.</h1>
          <p>
            Managed by the clinic desk/coordinator entity—not individual doctor logins. Control
            every specialist’s availability, inspect open vs booked slots by date, and move patients
            through their visit.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '0.7rem' }}>
          <div className="hero-slider-card" style={{ padding: '0.9rem 1.1rem' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                All Doctors &amp; Slots in One Place
              </div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>
                View 09:00–12:30 slot grids across every specialist and toggle availability live.
              </div>
            </div>
          </div>
          <div className="hero-slider-card" style={{ padding: '0.9rem 1.1rem' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Role-Verified Desk Access</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>
                Patient accounts are blocked (403); only Clinic Admin / authorized staff can enter.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card elevated-card">
        <span className="section-kicker">Clinic Operations Desk</span>
        <h2 className="page-title" style={{ fontSize: '1.55rem' }}>
          Clinic &amp; Doctor Panel Sign In
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          Sign in with your clinic coordinator account to manage doctors, slots, and patients.
        </p>

        {token && !isStaff && (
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
            or sign in below with clinic coordinator credentials.
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleConsoleSignIn} className="form-grid">
          <div className="field">
            <label htmlFor="doctor-email">Clinic Coordinator Email</label>
            <input
              id="doctor-email"
              type="email"
              className="input"
              placeholder="clinic@medislot.in"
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
              placeholder="Enter clinic coordinator password"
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
            {submitting ? 'Verifying Clinic Access…' : 'Open Doctor Operations Panel'}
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
