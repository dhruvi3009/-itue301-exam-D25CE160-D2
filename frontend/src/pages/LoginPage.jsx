import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          },
        });
        setSuccessMsg(
          res.message || 'Patient account registered! Please sign in with your credentials.'
        );
        setMode('login');
        setPassword('');
      } else {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email: email.trim(), password },
        });
        const userObj = res.user || { email: email.trim(), role: res.role };
        login(userObj, res.token);
        const userRole = userObj.role || res.role;
        navigate(userRole === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-wrapper">
      <div className="hero-panel">
        <span className="hero-kicker">MediSlot Clinic Platform</span>
        <h1>Zero double-bookings. Instant doctor visibility.</h1>
        <p>
          Replace paper appointment registers with real-time slot reservations, transparent
          in-person &amp; video consultation fees, and seamless patient visit tracking.
        </p>
        <div className="hero-highlights">
          <div className="hero-point">
            <span>01</span>
            <span>Real-time slot locking between 09:00 and 12:30</span>
          </div>
          <div className="hero-point">
            <span>02</span>
            <span>20% automated fee discount on video consultations</span>
          </div>
          <div className="hero-point">
            <span>03</span>
            <span>Live status lifecycle from booked to completed</span>
          </div>
        </div>
      </div>

      <div className="card elevated-card">
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Patient Register
          </button>
        </div>

        <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
          {mode === 'login' ? 'Sign in to MediSlot' : 'Create Patient Account'}
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          {mode === 'login'
            ? 'Access patient booking or the doctor consultation console.'
            : 'Register as a patient to book and track clinic appointments.'}
        </p>

        {successMsg && (
          <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
            {successMsg}
          </div>
        )}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          {mode === 'register' && (
            <>
              <div className="field">
                <label htmlFor="reg-name">Full Name</label>
                <input
                  id="reg-name"
                  type="text"
                  className="input"
                  placeholder="Aarav Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="reg-phone">10-Digit Phone</label>
                <input
                  id="reg-phone"
                  type="tel"
                  className="input"
                  placeholder="9876543210"
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="patient@medislot.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ marginTop: '0.35rem' }}
          >
            {submitting
              ? 'Please wait…'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Patient Account'}
          </button>
        </form>
      </div>
    </section>
  );
}
