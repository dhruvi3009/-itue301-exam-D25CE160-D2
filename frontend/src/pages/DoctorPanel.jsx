const WORKFLOW_STAGES = [
  { step: '01', status: 'booked', description: 'Patient reserved slot online' },
  { step: '02', status: 'checked-in', description: 'Arrived at clinic reception / video lobby' },
  { step: '03', status: 'in-consultation', description: 'Active consultation with doctor' },
  { step: '04', status: 'completed', description: 'Visit finished and notes closed' },
];

export default function DoctorPanel() {
  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Consultation Console</h1>
          <p className="page-subtitle">
            Manage daily patient queue progression and clinic availability.
          </p>
        </div>
        <span className="role-chip">Doctor Access Only</span>
      </div>

      <div className="card elevated-card" style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          Patient Visit Status Progression
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
          Placeholder for status updates: appointments advance strictly forward through the four
          clinical stages below.
        </p>

        <div className="appointments-grid">
          {WORKFLOW_STAGES.map((item) => (
            <div
              key={item.status}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                background: '#f8fbfb',
              }}
            >
              <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--teal-700)' }}>
                STAGE {item.step}
              </div>
              <div style={{ fontWeight: 700, marginTop: '0.2rem', textTransform: 'capitalize' }}>
                {item.status}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {item.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
