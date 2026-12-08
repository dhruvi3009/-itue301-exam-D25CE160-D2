import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest, TIME_SLOTS } from '../utils/api';

const STATUS_STYLES = {
  booked: { background: '#DBEAFE', color: '#1D4ED8', borderColor: '#93C5FD' },
  'checked-in': { background: '#CCFBF1', color: '#0F766E', borderColor: '#5EEAD4' },
  'in-consultation': { background: '#FFEDD5', color: '#C2410C', borderColor: '#FDBA74' },
  completed: { background: '#DCFCE7', color: '#15803D', borderColor: '#86EFAC' },
  cancelled: { background: '#F1F5F9', color: '#475569', borderColor: '#CBD5E1' },
};

const NEXT_ACTION_LABEL = {
  booked: 'Check In',
  'checked-in': 'Start Consult',
  'in-consultation': 'Complete',
};

const STATUS_FILTERS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

function formatDate(rawDate) {
  if (!rawDate) return '—';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function toIsoDay(rawDate) {
  if (!rawDate) return '';
  return new Date(rawDate).toISOString().split('T')[0];
}

export default function DoctorPanel() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const [busyApptId, setBusyApptId] = useState('');
  const [busyDoctorId, setBusyDoctorId] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadConsoleData() {
      setLoading(true);
      setError('');
      try {
        const [docsRes, apptsRes] = await Promise.all([
          apiRequest('/doctors'),
          apiRequest('/appointments', { token }),
        ]);

        if (!ignore) {
          setDoctors(docsRes.doctors || []);
          setAppointments(apptsRes.appointments || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!ignore) {
          setError(err.message || 'Unable to load doctor operations data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadConsoleData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleToggleAvailability = async (doctor) => {
    setBusyDoctorId(doctor._id);
    setFeedback('');
    try {
      const res = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
        body: { isAvailable: !doctor.isAvailable },
      });
      const updated = res.doctor;
      setDoctors((prev) => prev.map((d) => (d._id === doctor._id ? updated : d)));
      setFeedback(
        `${updated.name} marked ${updated.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(err.message || 'Failed to update availability.');
    } finally {
      setBusyDoctorId('');
    }
  };

  const handleAdvanceStatus = async (appt) => {
    setBusyApptId(appt._id);
    setFeedback('');
    try {
      const res = await apiRequest(`/appointments/${appt._id}/status`, {
        method: 'PATCH',
        token,
        body: {},
      });
      const updated = res.appointment;
      setAppointments((prev) => prev.map((a) => (a._id === appt._id ? updated : a)));
      setFeedback(`Appointment ${updated.appointmentNo} moved to '${updated.status}'.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(err.message || 'Could not update appointment status.');
    } finally {
      setBusyApptId('');
    }
  };

  // Queue KPIs
  const totalCount = appointments.length;
  const remainingCount = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  ).length;
  const availableDoctorsCount = doctors.filter((d) => d.isAvailable).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  const filteredAppointments = appointments.filter((a) => {
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    const matchesDoctor = doctorFilter === 'All' || a.doctorId?._id === doctorFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.appointmentNo?.toLowerCase().includes(q) ||
      a.patientId?.name?.toLowerCase().includes(q) ||
      a.patientId?.phone?.includes(q);
    return matchesStatus && matchesDoctor && matchesSearch;
  });

  return (
    <section className="page-enter">
      <div className="page-header">
        <div>
          <span className="section-kicker">Clinic Operations Console</span>
          <h1 className="page-title">Doctors, Slots &amp; Patient Queue Panel</h1>
          <p className="page-subtitle">
            Managed by {user?.name || 'Clinic Desk'} ({role === 'admin' ? 'Clinic Coordinator' : role})
            — toggle doctor availability, inspect daily 09:00–12:30 slots, and adjust patient visits.
          </p>
        </div>
        <span className="role-chip">{role === 'admin' ? 'Clinic Admin' : 'Doctor Console'}</span>
      </div>

      {feedback && (
        <div className="alert alert-info" style={{ marginBottom: '1.1rem' }}>
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="card loader-box">Loading doctors, slot schedules, and patient queue…</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          {/* 1. Queue & Doctor Overview Counts */}
          <div className="grid-4" style={{ marginTop: 0, marginBottom: '1.5rem' }}>
            <div className="stat-box">
              <div className="stat-num mono">{totalCount}</div>
              <div className="stat-label">Total Appointments</div>
            </div>
            <div className="stat-box">
              <div className="stat-num mono" style={{ color: '#C2410C' }}>
                {remainingCount}
              </div>
              <div className="stat-label">Patients Remaining</div>
            </div>
            <div className="stat-box">
              <div className="stat-num mono" style={{ color: '#0F766E' }}>
                {availableDoctorsCount} / {doctors.length}
              </div>
              <div className="stat-label">Available Doctors</div>
            </div>
            <div className="stat-box">
              <div className="stat-num mono" style={{ color: '#15803D' }}>
                {completedCount}
              </div>
              <div className="stat-label">Completed Visits</div>
            </div>
          </div>

          {/* 2. Per-Doctor Availability + Live 8-Slot Board */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-header-row" style={{ marginBottom: '1.15rem' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  Doctor Availability &amp; Daily Slot Schedule
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Inspect open vs booked slots for each doctor on the selected date and toggle
                  availability live.
                </p>
              </div>
              <div className="field" style={{ minWidth: '185px' }}>
                <label htmlFor="board-date">Slot Board Date</label>
                <input
                  id="board-date"
                  type="date"
                  className="input"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              {doctors.map((doc) => {
                const docDayAppts = appointments.filter(
                  (a) =>
                    a.doctorId?._id === doc._id &&
                    toIsoDay(a.date) === selectedDate &&
                    a.status !== 'cancelled'
                );

                return (
                  <div
                    key={doc._id}
                    style={{
                      padding: '1.15rem',
                      borderRadius: '16px',
                      border: '1px solid var(--border)',
                      background: '#f8fbfb',
                      display: 'grid',
                      gap: '0.85rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '1.04rem', fontWeight: 800 }}>{doc.name}</h3>
                          <span className={`avail-pill ${doc.isAvailable ? 'avail-on' : 'avail-off'}`}>
                            {doc.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                          {doc.specialization} · In-Person{' '}
                          <span className="mono">₹{doc.consultationFee}</span> / Video{' '}
                          <span className="mono">₹{Math.round(doc.consultationFee * 0.8)}</span> ·{' '}
                          <strong>{docDayAppts.length}</strong> / {TIME_SLOTS.length} slots booked on{' '}
                          <span className="mono">{selectedDate}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`btn btn-sm ${doc.isAvailable ? 'btn-danger-soft' : 'btn-primary'}`}
                        disabled={busyDoctorId === doc._id}
                        onClick={() => handleToggleAvailability(doc)}
                      >
                        {busyDoctorId === doc._id
                          ? 'Updating…'
                          : doc.isAvailable
                          ? 'Mark Unavailable'
                          : 'Mark Available'}
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(125px, 1fr))',
                        gap: '0.55rem',
                      }}
                    >
                      {TIME_SLOTS.map((slot) => {
                        const booking = docDayAppts.find((a) => a.timeSlot === slot);
                        const actionLabel = booking ? NEXT_ACTION_LABEL[booking.status] : null;

                        return (
                          <div
                            key={slot}
                            style={{
                              padding: '0.6rem 0.7rem',
                              borderRadius: '10px',
                              border: `1px solid ${
                                booking
                                  ? '#93C5FD'
                                  : doc.isAvailable
                                  ? 'var(--border)'
                                  : '#E2E8F0'
                              }`,
                              background: booking
                                ? '#EFF6FF'
                                : doc.isAvailable
                                ? '#FFFFFF'
                                : '#F1F5F9',
                              display: 'grid',
                              gap: '0.25rem',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                                {slot}
                              </span>
                              <span
                                style={{
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  color: booking
                                    ? '#1D4ED8'
                                    : doc.isAvailable
                                    ? '#059669'
                                    : '#64748B',
                                }}
                              >
                                {booking ? booking.status : doc.isAvailable ? 'Open' : 'Closed'}
                              </span>
                            </div>
                            {booking && (
                              <>
                                <div
                                  style={{
                                    fontSize: '0.74rem',
                                    fontWeight: 600,
                                    color: 'var(--text-primary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {booking.patientId?.name || booking.appointmentNo}
                                </div>
                                {actionLabel && (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    style={{ padding: '0.22rem 0.5rem', fontSize: '0.7rem' }}
                                    disabled={busyApptId === booking._id}
                                    onClick={() => handleAdvanceStatus(booking)}
                                  >
                                    {busyApptId === booking._id ? '…' : actionLabel}
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Queue Filters */}
          <div className="filters-bar">
            <div className="field">
              <label htmlFor="doc-search">Search Patient / Ref No</label>
              <input
                id="doc-search"
                type="text"
                className="input"
                placeholder="Search name, phone, or MS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="doc-status-filter">Filter by Status</label>
              <select
                id="doc-status-filter"
                className="select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {STATUS_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="doc-specialist-filter">Filter by Doctor</label>
              <select
                id="doc-specialist-filter"
                className="select"
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
              >
                <option value="All">All Doctors</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Patient Visit Queue Cards */}
          {filteredAppointments.length === 0 ? (
            <div className="card loader-box">No patient appointments match the selected filters.</div>
          ) : (
            <div className="appointments-grid">
              {filteredAppointments.map((appt) => {
                const pillStyle = STATUS_STYLES[appt.status] || STATUS_STYLES.booked;
                const actionLabel = NEXT_ACTION_LABEL[appt.status];

                return (
                  <article key={appt._id} className="appt-card">
                    <div className="appt-top">
                      <div>
                        <div className="appt-no mono">{appt.appointmentNo}</div>
                        <h3 className="appt-doctor">{appt.patientId?.name || 'Patient'}</h3>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {appt.patientId?.phone || appt.patientId?.email || ''}
                        </div>
                      </div>
                      <div className="badge-row">
                        {appt.visitType === 'video' && <span className="video-tag">VIDEO</span>}
                        <span className="status-pill" style={pillStyle}>
                          {appt.status}
                        </span>
                      </div>
                    </div>

                    <div className="appt-meta">
                      <div className="meta-item">
                        <span className="meta-label">Doctor</span>
                        <span className="meta-val">{appt.doctorId?.name || '—'}</span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-label">Date &amp; Slot</span>
                        <span className="meta-val mono">
                          {formatDate(appt.date)} · {appt.timeSlot}
                        </span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-label">Visit Type</span>
                        <span className="meta-val" style={{ textTransform: 'capitalize' }}>
                          {appt.visitType}
                        </span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-label">Fee</span>
                        <span className="meta-val mono">₹{appt.fee}</span>
                      </div>
                    </div>

                    <div className="appt-footer">
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {actionLabel ? 'Forward-only progression' : `Final state: ${appt.status}`}
                      </span>
                      {actionLabel && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={busyApptId === appt._id}
                          onClick={() => handleAdvanceStatus(appt)}
                        >
                          {busyApptId === appt._id ? 'Updating…' : actionLabel}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
