import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/appointments/my', { token });
        const list = res.appointments || res.data || (Array.isArray(res) ? res : []);
        if (!ignore) {
          setAppointments(list);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    setActionMessage('');
    try {
      const res = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updated = res.appointment || res.data || res;

      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === target._id
            ? {
                ...appt,
                ...updated,
                doctorId: updated.doctorId?.name ? updated.doctorId : appt.doctorId,
              }
            : appt
        )
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionMessage(err.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  const upcomingCount = appointments.filter((a) => a.status === 'booked').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <section className="page-enter">
      <div className="page-header">
        <div>
          <span className="section-kicker">Patient Visit Tracker</span>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track upcoming consultations, visit modes, and cancellation eligibility.
          </p>
        </div>
      </div>

      <div className="stats-strip">
        <div className="stat-box">
          <div className="stat-num mono">{appointments.length}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        <div className="stat-box">
          <div className="stat-num mono">{upcomingCount}</div>
          <div className="stat-label">Active Booked Slots</div>
        </div>
        <div className="stat-box">
          <div className="stat-num mono">{completedCount}</div>
          <div className="stat-label">Completed Visits</div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label htmlFor="status-filter">Filter by Status</label>
          <select
            id="status-filter"
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="visit-type-filter">Filter by Visit Type</label>
          <select
            id="visit-type-filter"
            className="select"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMessage && (
        <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="card loader-box">Loading your appointments…</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card loader-box">
          {appointments.length === 0
            ? 'No appointments booked yet.'
            : 'No appointments match the selected filters.'}
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
