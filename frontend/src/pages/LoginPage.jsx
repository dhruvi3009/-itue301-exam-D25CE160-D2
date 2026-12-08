import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useScrollReveal from '../hooks/useScrollReveal';
import { apiRequest } from '../utils/api';

const SERVICES = [
  {
    code: 'CD',
    title: 'Cardiology & Heart Care',
    desc: 'Preventive ECG evaluations, blood pressure management, and specialist consultations.',
    tag: 'In-Person & Video',
  },
  {
    code: 'GM',
    title: 'General Medicine',
    desc: 'Same-day primary care, fever clinics, chronic care follow-ups, and prescriptions.',
    tag: 'Morning Slots',
  },
  {
    code: 'OR',
    title: 'Orthopedics & Joint Care',
    desc: 'Sports injury assessments, spine consultations, and mobility recovery plans.',
    tag: 'Specialist Clinic',
  },
  {
    code: 'DM',
    title: 'Dermatology & Skin',
    desc: 'Clinical dermatology, allergy screening, and remote video skin follow-ups.',
    tag: '20% Video Off',
  },
  {
    code: 'VC',
    title: 'HD Video Consultations',
    desc: 'Consult your specialist remotely at 80% of the standard clinic fee.',
    tag: 'Instant Savings',
  },
  {
    code: 'VT',
    title: 'Live Visit Tracking',
    desc: 'Follow your appointment through booked, checked-in, consultation, and completed.',
    tag: 'Real-Time Status',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Select Your Specialist',
    desc: 'View real-time doctor availability and transparent in-person vs video fees.',
  },
  {
    num: '02',
    title: 'Reserve a 30-Min Slot',
    desc: 'Pick any open slot from 09:00 to 12:30 with automated conflict protection.',
  },
  {
    num: '03',
    title: 'Arrive or Join Video',
    desc: 'Track visit status online and cancel anytime before check-in if plans change.',
  },
];

const WHY_US = [
  {
    title: 'Zero Double-Bookings',
    desc: 'Server-side slot locking verifies doctor, UTC date, and timeSlot before confirming.',
  },
  {
    title: 'Fast Morning-Rush Lookup',
    desc: 'Frequently read specialist schedules are cached in-memory for instant page loads.',
  },
  {
    title: 'Non-Blocking Reminders',
    desc: 'Bookings confirm immediately while SMS reminders dispatch asynchronously.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Aarav Patel',
    visit: 'General Medicine · Video',
    quote: 'Booked the 09:30 slot in under a minute and saved 20% automatically on the video visit.',
  },
  {
    name: 'Neha Sharma',
    visit: 'Cardiology · In-Person',
    quote: 'No phone wait or register mix-ups. My appointment number arrived immediately.',
  },
  {
    name: 'Riya Deshmukh',
    visit: 'Orthopedics · In-Person',
    quote: 'Seeing live status move from booked to checked-in kept our waiting time predictable.',
  },
  {
    name: 'Karan Joshi',
    visit: 'General Medicine · In-Person',
    quote: 'Cancelled my morning slot with one click when my schedule shifted—super smooth.',
  },
  {
    name: 'Meera Trivedi',
    visit: 'Cardiology · Video',
    quote: 'Clear fee preview before confirming and easy filtering across past visits.',
  },
];

const FAQS = [
  {
    q: 'How is the video consultation fee calculated?',
    a: 'Video consultations are automatically priced at 80% of the specialist’s consultationFee, rounded to the nearest rupee (e.g., ₹500 becomes ₹400).',
  },
  {
    q: 'Can two patients book the same doctor and time slot?',
    a: 'No. MediSlot enforces a server-side clash check on doctorId, UTC midnight date, and timeSlot, returning 409 Conflict if the slot is already active.',
  },
  {
    q: 'What are the available clinic time slots?',
    a: 'Morning appointments operate in 30-minute windows: 09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, and 12:30.',
  },
  {
    q: 'When can I cancel an appointment?',
    a: 'Patients can cancel their own appointment anytime while its status is booked. Once checked-in or completed, cancellation is locked.',
  },
  {
    q: 'Does a cancelled slot become available again?',
    a: 'Yes. Cancelled appointments do not block the slot, so another patient can immediately reserve that doctor and time.',
  },
  {
    q: 'How do clinic coordinators manage availability and patient flow?',
    a: 'Authorized clinic staff sign in at the Clinic / Doctor Console to toggle doctor availability, inspect daily slot grids, and advance patient statuses.',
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
  const { user, token, role, login } = useAuth();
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
  const [slideIdx, setSlideIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  useScrollReveal([doctors.length]);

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

  // Auto-advance hero doctor slider smoothly every 4.5s
  useEffect(() => {
    if (doctors.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % doctors.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [doctors.length]);

  const featuredDoctor = doctors.length > 0 ? doctors[slideIdx % doctors.length] : null;

  const handleBookOrSignIn = (e) => {
    if (token) return;
    e.preventDefault();
    const card = document.getElementById('auth-card');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const emailInput = document.getElementById('login-email');
    if (emailInput) {
      setTimeout(() => emailInput.focus(), 250);
    }
  };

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
        navigate(userRole === 'doctor' || userRole === 'admin' ? '/doctor' : '/book');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter">
      {/* 1. Hero + Floating Orbs + Auto Doctor Slider + Auth Card */}
      <section className="auth-wrapper">
        <div className="hero-panel">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <span className="hero-kicker">
              <span className="live-dot" />
              MediSlot Multi-Speciality Clinic
            </span>
            <h1>Precision Clinic Scheduling, Zero Waitlist Chaos.</h1>
            <p>
              Book verified specialists in seconds, lock conflict-free 30-minute slots, save 20% on
              video consultations, and track every stage of your clinic visit.
            </p>
            <div className="hero-cta-row">
              <a
                href={token ? undefined : '#auth-card'}
                onClick={() => token && navigate('/book')}
                className="btn btn-light"
              >
                {token ? 'Book an Appointment' : 'Book a Slot Now'}
              </a>
              <a href="#specialists" className="btn btn-ghost-light">
                Explore Specialists
              </a>
            </div>
          </div>

          {featuredDoctor && (
            <div className="hero-slider-card">
              <div
                key={featuredDoctor._id}
                className="slide-animate"
                style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}
              >
                <div className="doc-avatar" style={{ background: 'rgba(255,255,255,0.22)' }}>
                  {getInitials(featuredDoctor.name)}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{featuredDoctor.name}</div>
                  <div style={{ fontSize: '0.82rem', opacity: 0.92 }}>
                    {featuredDoctor.specialization} ·{' '}
                    <span className="mono">₹{featuredDoctor.consultationFee}</span> ·{' '}
                    {featuredDoctor.isAvailable ? 'Available Today' : 'Unavailable'}
                  </div>
                </div>
              </div>
              <div className="slider-controls">
                <button
                  type="button"
                  aria-label="Previous doctor"
                  className="slider-btn"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + doctors.length) % doctors.length)
                  }
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Next doctor"
                  className="slider-btn"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % doctors.length)}
                >
                  →
                </button>
              </div>
            </div>
          )}
        </div>

        <div id="auth-card" className="card elevated-card">
          {token ? (
            <div style={{ display: 'grid', gap: '1rem', height: '100%', alignContent: 'center' }}>
              <span className="section-kicker" style={{ width: 'fit-content' }}>
                Active Session · {role}
              </span>
              <h2 className="page-title" style={{ fontSize: '1.5rem' }}>
                Welcome back, {user?.name || 'Patient'}
              </h2>
              <p className="page-subtitle">
                You are signed in to MediSlot. Jump straight to booking or manage clinic visits.
              </p>
              <div style={{ display: 'grid', gap: '0.7rem', marginTop: '0.4rem' }}>
                {role === 'doctor' || role === 'admin' ? (
                  <Link to="/doctor" className="btn btn-primary">
                    Open Doctor Operations Panel
                  </Link>
                ) : (
                  <>
                    <Link to="/book" className="btn btn-primary">
                      Book New Appointment
                    </Link>
                    <Link to="/my-appointments" className="btn btn-outline">
                      View My Appointments
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.1rem' }}>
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
                {mode === 'login' ? 'Patient Sign In' : 'Create Patient Account'}
              </h2>
              <p className="page-subtitle" style={{ marginBottom: '1.15rem' }}>
                {mode === 'login'
                  ? 'Sign in with your patient account to book and manage visits.'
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
                  style={{ marginTop: '0.25rem' }}
                >
                  {submitting
                    ? 'Please wait…'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Patient Account'}
                </button>
              </form>

              <div
                style={{
                  marginTop: '1.15rem',
                  paddingTop: '0.9rem',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <span>Managing clinic doctors &amp; slots?</span>
                <Link
                  to="/doctor-login"
                  style={{ color: 'var(--teal-700)', fontWeight: 700, textDecoration: 'none' }}
                >
                  Clinic Console Sign In →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 2. About Section with Scroll-Triggered Progress Bars */}
      <section id="about" className="section-block card reveal">
        <div className="about-grid">
          <div>
            <span className="section-kicker">About MediSlot</span>
            <h2 className="section-heading">Built to Eliminate Paper Register Bottlenecks</h2>
            <p className="section-lead">
              MediSlot unifies patient self-service booking, clinic operations queue control, and
              high-speed cached specialist discovery so morning clinic hours run smoothly.
            </p>
          </div>
          <div className="progress-stack">
            <div>
              <div className="progress-row-head">
                <span>Conflict-Free Slot Reservation</span>
                <span className="mono">100%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="progress-row-head">
                <span>Cached Doctor Directory Speedup</span>
                <span className="mono">92%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '92%' }} />
              </div>
            </div>
            <div>
              <div className="progress-row-head">
                <span>Patient Status Transparency</span>
                <span className="mono">98%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '98%' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services Section (6 Multi-Speciality Cards) */}
      <section id="services" className="section-block reveal">
        <div className="section-header-row">
          <div>
            <span className="section-kicker">Medical Services</span>
            <h2 className="section-heading">Multi-Speciality Care Under One Roof</h2>
          </div>
        </div>
        <div className="grid-3">
          {SERVICES.map((srv, i) => (
            <article
              key={srv.title}
              className={`service-card reveal reveal-delay-${(i % 3) + 1}`}
            >
              <div className="icon-badge mono">{srv.code}</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {srv.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{srv.desc}</p>
              <span className="service-tag">{srv.tag}</span>
            </article>
          ))}
        </div>
      </section>

      {/* 4. How It Works (3-Step Journey) */}
      <section className="section-block reveal">
        <span className="section-kicker">How It Works</span>
        <h2 className="section-heading">Three Simple Steps to Your Consultation</h2>
        <div className="grid-3" style={{ marginTop: '1.25rem' }}>
          {STEPS.map((step, i) => (
            <div key={step.num} className={`step-card reveal reveal-delay-${i + 1}`}>
              <div className="icon-badge mono">{step.num}</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {step.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Doctors / Specialists Section */}
      {doctors.length > 0 && (
        <section id="specialists" className="section-block reveal">
          <div className="section-header-row">
            <div>
              <span className="section-kicker">Our Specialists</span>
              <h2 className="section-heading">Clinic Doctors &amp; Consultation Fees</h2>
              <p className="section-lead">
                Live specialist availability fetched from the clinic directory.
              </p>
            </div>
            <Link
              to={token ? '/book' : '/#auth-card'}
              onClick={handleBookOrSignIn}
              className="btn btn-outline btn-sm"
            >
              Book Appointment →
            </Link>
          </div>

          <div className="grid-4">
            {doctors.map((doc, i) => (
              <article
                key={doc._id}
                className={`doc-showcase-card reveal reveal-delay-${(i % 3) + 1}`}
              >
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
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 6. Why Choose Us */}
      <section className="section-block reveal">
        <span className="section-kicker">Why Choose MediSlot</span>
        <h2 className="section-heading">Engineered for Clinic Reliability</h2>
        <div className="grid-3" style={{ marginTop: '1.25rem' }}>
          {WHY_US.map((item, i) => (
            <div key={item.title} className={`feature-card reveal reveal-delay-${i + 1}`}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Patient Testimonials */}
      <section className="section-block reveal">
        <span className="section-kicker">Patient Stories</span>
        <h2 className="section-heading">Trusted by Patients Across Specialities</h2>
        <div className="testimonials-grid" style={{ marginTop: '1.25rem' }}>
          {TESTIMONIALS.map((t, i) => (
            <blockquote
              key={t.name}
              className={`testimonial-card reveal reveal-delay-${(i % 3) + 1}`}
            >
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '0.9rem' }}>
                “{t.quote}”
              </p>
              <footer style={{ fontSize: '0.82rem' }}>
                <strong>{t.name}</strong>
                <div style={{ color: 'var(--teal-700)', fontWeight: 600 }}>{t.visit}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 8. FAQ Section + Support CTA Card */}
      <section id="faq" className="section-block reveal">
        <span className="section-kicker">Common Questions</span>
        <h2 className="section-heading" style={{ marginBottom: '1.25rem' }}>
          Frequently Asked Questions
        </h2>
        <div className="faq-layout">
          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon mono">+</span>
                  </button>
                  <div className="faq-collapse">
                    <div className="faq-answer">{item.a}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="card elevated-card">
            <span className="section-kicker">Need Help?</span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Clinic Reception Desk
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Morning consultations run 09:00 – 12:30. Sign in to reserve or manage your slot
              online without waiting on hold.
            </p>
            <a href="#auth-card" className="btn btn-primary btn-sm">
              Go to Patient Portal
            </a>
          </aside>
        </div>
      </section>

      {/* 9. Final CTA Banner */}
      <section className="cta-banner reveal">
        <div className="hero-orb hero-orb-1" />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h2 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            Ready to Book Your Clinic Visit?
          </h2>
          <p style={{ opacity: 0.92, fontSize: '0.95rem' }}>
            Reserve an in-person or discounted video slot in seconds.
          </p>
        </div>
        <Link
          to={token ? '/book' : '/#auth-card'}
          onClick={handleBookOrSignIn}
          className="btn btn-light"
          style={{ position: 'relative', zIndex: 2 }}
        >
          {token ? 'Open Booking Form' : 'Sign In & Book'}
        </Link>
      </section>
    </div>
  );
}
