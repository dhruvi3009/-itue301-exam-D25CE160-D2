import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('patient');
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const displayName = email.split('@')[0] || 'Clinic User';
    login(
      {
        id: `local-${selectedRole}`,
        name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
        email: email.trim().toLowerCase(),
        role: selectedRole,
      },
      `demo-jwt-token-${selectedRole}`
    );

    navigate(selectedRole === 'doctor' ? '/doctor' : '/book');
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
        <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
          Sign in to MediSlot
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          Access patient booking or the doctor consultation console.
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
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

          <div className="field">
            <label htmlFor="login-role">Portal Role (Task 1 Preview)</label>
            <select
              id="login-role"
              className="select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.35rem' }}>
            Continue to Portal
          </button>
        </form>
      </div>
    </section>
  );
}
