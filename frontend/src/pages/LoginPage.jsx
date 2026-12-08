import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const STEPS = [
  {
    num: '01',
    title: 'Choose a Specialist',
    desc: 'Browse real-time doctor availability and transparent consultation fees before booking.',
  },
  {
    num: '02',
    title: 'Lock Your 30-Min Slot',
    desc: 'Reserve an in-person or video visit between 09:00 and 12:30 with zero double-bookings.',
  },
  {
    num: '03',
    title: 'Track Visit Progress',
    desc: 'Follow live stages from booked and checked-in through consultation and completion.',
  },
];

const FAQS = [
  {
    q: 'How is the video consultation fee calculated?',
    a: 'Video consultations receive an automatic 20% discount on the specialist’s base consultation fee, rounded to the nearest rupee.',
  },
  {
    q: 'Can two patients book the same doctor and time slot?',
    a: 'No. MediSlot enforces server-side slot locking per doctor, date, and 30-minute time slot so double-bookings are rejected immediately.',
  },
  {
    q: 'When can I cancel an appointment?',
    a: 'You can cancel any appointment directly from My Appointments while its status is still booked. Cancelled slots immediately reopen for other patients.',
  },
  {
    q: 'What are the clinic consultation hours?',
    a: 'Morning clinic slots run every 30 minutes from 09:00 through 12:30 across all specialities.',
  },
];

function getInitials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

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

  const [doctors, setDoctors] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let ignore = false;
    apiRequest('/doctors')
      .then((res) => {
        if (!ignore && Array.isArray(res.doctors)) {
          setDoctors(res.doctors);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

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
    <div>
      <section className="auth-wrapper">
        <div className="hero-panel">
          <div>
            <span className="hero-kicker">MediSlot Multi-Speciality Clinic</span>
            <h1>Modern Care, Booked Without the Morning Rush.</h1>
            <p>
              Replace paper appointment registers with real-time specialist availability, instant
              slot locking, transparent video pricing, and live visit tracking.
            </p>
            <div className="hero-cta-row">
              <a href="#auth-card" className="btn btn-light">
                Patient &amp; Doctor Portal
              </a>
              <a href="#specialists" className="btn btn-ghost-light">
                Meet Our Specialists
              </a>
            </div>
          </div>

          <div className="hero-metrics">
            <div className="metric-tile">
              <div className="metric-val mono">09:00–12:30</div>
              <div className="metric-lbl">Daily 30-min clinic slots</div>
            </div>
            <div className="metric-tile">
              <div className="metric-val mono">20% Off</div>
              <div className="metric-lbl">Video consultation visits</div>
            </div>
            <div className="metric-tile">
              <div className="metric-val mono">Zero</div>
              <div className="metric-lbl">Double-booked slots</div>
            </div>
          </div>
        </div>

        <div id="auth-card" className="card elevated-card">
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.15rem' }}>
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
          <p className="page-subtitle" style={{ marginBottom: '1.2rem' }}>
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
              style={{ marginTop: '0.3rem' }}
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

      {doctors.length > 0 && (
        <section id="specialists" className="section-block">
          <span className="section-kicker">Our Specialists</span>
          <h2 className="section-heading">Trusted Clinic Doctors</h2>
          <p className="section-lead">
            Live specialist roster served via cached API endpoints for fast morning-rush lookup.
          </p>

          <div className="grid-4">
            {doctors.map((doc) => (
              <div key={doc._id} className="doc-showcase-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.9rem',
                  }}
                >
                  <div className="doc-avatar">{getInitials(doc.name)}</div>
                  <span className={`avail-pill ${doc.isAvailable ? 'avail-on' : 'avail-off'}`}>
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{doc.name}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--teal-700)', fontWeight: 600 }}>
                  {doc.specialization}
                </p>
                <div
                  style={{
                    marginTop: '0.9rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>In-Person / Video</span>
                  <span className="mono" style={{ fontWeight: 700 }}>
                    ₹{doc.consultationFee} / ₹{Math.round(doc.consultationFee * 0.8)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section-block">
        <span className="section-kicker">How It Works</span>
        <h2 className="section-heading">Three Simple Steps to Your Visit</h2>
        <div className="grid-3">
          {STEPS.map((step) => (
            <div key={step.num} className="step-card">
              <div className="step-badge mono">{step.num}</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {step.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block">
        <span className="section-kicker">Common Questions</span>
        <h2 className="section-heading">Frequently Asked Questions</h2>
        <div className="faq-list">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="faq-item">
              <button
                type="button"
                className="faq-trigger"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              >
                <span>{item.q}</span>
                <span className="mono" style={{ color: 'var(--teal-700)' }}>
                  {openFaq === idx ? '−' : '+'}
                </span>
              </button>
              {openFaq === idx && <div className="faq-answer">{item.a}</div>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
