import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest, TIME_SLOTS } from '../utils/api';

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setLoadError('');
      try {
        const res = await apiRequest('/doctors');
        const list = res.doctors || res.data || (Array.isArray(res) ? res : []);
        if (!ignore) {
          setDoctors(list);
          if (list.length > 0) {
            setSelectedDoctorId(list[0]._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(err.message || 'Unable to load doctors list.');
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render from selected doctor and visit type (never stored in state)
  const selectedDoctor = doctors.find((doc) => doc._id === selectedDoctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBookingSuccess('');
    setBookingError('');
    setSubmitting(true);

    try {
      const res = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId: selectedDoctorId,
          date,
          timeSlot,
          visitType,
        },
      });
      const created = res.appointment || res.data || res;
      setBookingSuccess(
        `Appointment booked! Reference No: ${created.appointmentNo} (Payable Fee: ₹${created.fee ?? payableFee})`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setBookingError(err.message || 'Could not complete booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-enter">
      <div className="page-header">
        <div>
          <span className="section-kicker">Instant Slot Reservation</span>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, preferred date, and 30-minute clinic slot.
          </p>
        </div>
      </div>

      {loadingDoctors ? (
        <div className="card loader-box">Loading clinic specialists and consultation fees…</div>
      ) : loadError ? (
        <div className="alert alert-error">{loadError}</div>
      ) : (
        <div className="booking-layout">
          <div className="card elevated-card">
            {bookingSuccess && (
              <div className="alert alert-success" style={{ marginBottom: '1.25rem' }}>
                {bookingSuccess}
              </div>
            )}
            {bookingError && (
              <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
                {bookingError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="doctor-select">Select Doctor</label>
                  <select
                    id="doctor-select"
                    className="select"
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    required
                  >
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                        {!doc.isAvailable ? ' [Unavailable]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="appointment-date">Appointment Date</label>
                  <input
                    id="appointment-date"
                    type="date"
                    className="input"
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="time-slot-select">Time Slot</label>
                <select
                  id="time-slot-select"
                  className="select"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                <div className="slot-pills">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-btn ${timeSlot === slot ? 'active' : ''}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Visit Type</label>
                <div className="segmented">
                  <label className={`segment-option ${visitType === 'in-person' ? 'selected' : ''}`}>
                    <span>
                      <input
                        type="radio"
                        name="visitType"
                        value="in-person"
                        checked={visitType === 'in-person'}
                        onChange={(e) => setVisitType(e.target.value)}
                      />
                      In-Person Visit
                    </span>
                    <span className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      100% fee
                    </span>
                  </label>

                  <label className={`segment-option ${visitType === 'video' ? 'selected' : ''}`}>
                    <span>
                      <input
                        type="radio"
                        name="visitType"
                        value="video"
                        checked={visitType === 'video'}
                        onChange={(e) => setVisitType(e.target.value)}
                      />
                      Video Consultation
                    </span>
                    <span className="mono" style={{ fontSize: '0.82rem', color: 'var(--emerald-600)' }}>
                      20% off
                    </span>
                  </label>
                </div>
              </div>

              <div className="fee-banner">
                <div>
                  <div
                    style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}
                  >
                    Consultation Summary
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {selectedDoctor ? `${selectedDoctor.name} · ${visitType}` : 'Select a doctor'}
                  </div>
                </div>
                <div className="fee-amount mono">Payable fee: ₹{payableFee}</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || !selectedDoctorId}
                >
                  {submitting ? 'Booking Slot…' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>

          <aside className="card">
            <span className="section-kicker">Specialist Details</span>
            {selectedDoctor ? (
              <div style={{ display: 'grid', gap: '0.85rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{selectedDoctor.name}</h2>
                  <p style={{ color: 'var(--teal-700)', fontWeight: 600, fontSize: '0.9rem' }}>
                    {selectedDoctor.specialization}
                  </p>
                </div>

                <div>
                  <span
                    className={`avail-pill ${
                      selectedDoctor.isAvailable ? 'avail-on' : 'avail-off'
                    }`}
                  >
                    {selectedDoctor.isAvailable
                      ? 'Accepting Bookings'
                      : 'Currently Unavailable'}
                  </span>
                </div>

                <div className="appt-meta">
                  <div className="meta-item">
                    <span className="meta-label">In-Person Fee</span>
                    <span className="meta-val mono">₹{selectedDoctor.consultationFee}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Video Fee (80%)</span>
                    <span className="meta-val mono">
                      ₹{Math.round(selectedDoctor.consultationFee * 0.8)}
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Selected slot: <strong className="mono">{date}</strong> at{' '}
                  <strong className="mono">{timeSlot}</strong>. Your booking is locked exclusively
                  for you upon confirmation.
                </p>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No specialist selected.</p>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
