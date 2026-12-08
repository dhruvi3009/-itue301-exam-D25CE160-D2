const STATUS_STYLES = {
  booked: {
    background: '#DBEAFE',
    color: '#1D4ED8',
    borderColor: '#93C5FD',
  },
  'checked-in': {
    background: '#CCFBF1',
    color: '#0F766E',
    borderColor: '#5EEAD4',
  },
  'in-consultation': {
    background: '#FFEDD5',
    color: '#C2410C',
    borderColor: '#FDBA74',
  },
  completed: {
    background: '#DCFCE7',
    color: '#15803D',
    borderColor: '#86EFAC',
  },
  cancelled: {
    background: '#F1F5F9',
    color: '#475569',
    borderColor: '#CBD5E1',
  },
};

function formatDateDDMMYYYY(rawDate) {
  if (!rawDate) return '—';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillStyle = STATUS_STYLES[status] || STATUS_STYLES.booked;

  return (
    <article className="appt-card">
      <div className="appt-top">
        <div>
          <div className="appt-no mono">{appointmentNo}</div>
          <h3 className="appt-doctor">{doctorName}</h3>
        </div>
        <div className="badge-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="appt-meta">
        <div className="meta-item">
          <span className="meta-label">Date</span>
          <span className="meta-val mono">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Time Slot</span>
          <span className="meta-val mono">{timeSlot}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Visit Type</span>
          <span className="meta-val" style={{ textTransform: 'capitalize' }}>
            {visitType}
          </span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Fee</span>
          <span className="meta-val mono">₹{fee}</span>
        </div>
      </div>

      <div className="appt-footer">
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {status === 'booked' ? 'Eligible for cancellation' : `Current status: ${status}`}
        </span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
