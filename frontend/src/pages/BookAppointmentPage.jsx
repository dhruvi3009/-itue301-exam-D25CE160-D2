import { useState } from 'react';
import { INITIAL_DOCTORS, TIME_SLOTS } from '../data/mockClinicData';

export default function BookAppointmentPage() {
  const doctors = INITIAL_DOCTORS;
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctors[0]?._id || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [bookingMessage, setBookingMessage] = useState('');

  // Derived during render from selected doctor and visit type (no separate state variable)
  const selectedDoctor = doctors.find((doc) => doc._id === selectedDoctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    if (!selectedDoctor.isAvailable) {
      setBookingMessage(`${selectedDoctor.name} is currently unavailable.`);
      return;
    }

    const generatedNo = `MS${Date.now()}${Math.floor(10 + Math.random() * 90)}`;
    setBookingMessage(
      `Appointment ${generatedNo} prepared for ${selectedDoctor.name} on ${date} at ${timeSlot} (${visitType}) · ₹${payableFee}.`
    );
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, preferred date, and 30-minute clinic slot.
          </p>
        </div>
      </div>

      <div className="card elevated-card">
        {bookingMessage && (
          <div className="alert alert-success" style={{ marginBottom: '1.25rem' }}>
            {bookingMessage}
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
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Consultation Summary
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                {selectedDoctor ? `${selectedDoctor.name} · ${visitType}` : 'Select a doctor'}
              </div>
            </div>
            <div className="fee-amount mono">Payable fee: ₹{payableFee}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              Confirm Appointment
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
