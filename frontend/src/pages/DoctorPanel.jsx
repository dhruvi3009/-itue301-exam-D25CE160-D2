import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const STATUS_STYLES = {
  booked: { background: '#DBEAFE', color: '#1D4ED8', borderColor: '#93C5FD' },
  'checked-in': { background: '#CCFBF1', color: '#0F766E', borderColor: '#5EEAD4' },
  'in-consultation': { background: '#FFEDD5', color: '#C2410C', borderColor: '#FDBA74' },
  completed: { background: '#DCFCE7', color: '#15803D', borderColor: '#86EFAC' },
  cancelled: { background: '#F1F5F9', color: '#475569', borderColor: '#CBD5E1' },
};

const NEXT_ACTION_LABEL = {
  booked: 'Check In Patient',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Mark Completed',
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

export default function DoctorPanel() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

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
          setError(err.message || 'Unable to load doctor console data.');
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
        `${updated.name} is now marked as ${updated.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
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

  // Queue metrics derived from live appointments
  const totalCount = appointments.length;
  const remainingCount = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  ).length;
  const inConsultationCount = appointments.filter((a) => a.status === 'in-consultation').length;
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
    <section>
      <div className="page-header">
        <div>
          <span className="section-kicker">Doctor Console</span>
          <h1 className="page-title">Doctor Consultation &amp; Queue Panel</h1>
          <p className="page-subtitle">
            Welcome {user?.name || 'Doctor'} — manage specialist availability, monitor remaining
            patients, and advance visit statuses.
          </p>
        </div>
        <span className="role-chip">Doctor Access Only</span>
      </div>

      {feedback && (
        <div className="alert alert-info" style={{ marginBottom: '1.1rem' }}>
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="card loader-box">Loading doctor queue and clinic availability…</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          {/* Live Queue Counts */}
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
                {inConsultationCount}
              </div>
              <div className="stat-label">In Consultation Now</div>
            </div>
            <div className="stat-box">
              <div className="stat-num mono" style={{ color: '#15803D' }}>
                {completedCount}
              </div>
              <div className="stat-label">Completed Visits</div>
            </div>
          </div>

          {/* Manage Specialist Availability */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-header-row" style={{ marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                  Manage Specialist Availability
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Toggling availability updates MongoDB and invalidates the cached doctor list.
                </p>
              </div>
            </div>

            <div className="grid-4" style={{ marginTop: 0 }}>
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    padding: '1rem',
                    borderRadius: '14px',
                    border: '1px solid var(--border)',
                    background: '#f8fbfb',
                    display: 'grid',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{doc.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--teal-700)', fontWeight: 600 }}>
                        {doc.specialization}
                      </div>
                    </div>
                    <span className={`avail-pill ${doc.isAvailable ? 'avail-on' : 'avail-off'}`}>
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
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
                      ? 'Set Unavailable'
                      : 'Mark Available'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Queue Filters */}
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

          {/* Patient Visit Queue */}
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
                        <h3 className="appt-doctor">
                          {appt.patientId?.name || 'Patient'}
                        </h3>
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
