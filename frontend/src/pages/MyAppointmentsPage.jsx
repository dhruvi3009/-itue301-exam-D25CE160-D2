import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { INITIAL_APPOINTMENTS } from '../data/mockClinicData';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((appt) =>
        appt.appointmentNo === appointmentNo ? { ...appt, status: 'cancelled' } : appt
      )
    );
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track upcoming consultations, visit modes, and cancellation eligibility.
          </p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="card loader-box">No appointments scheduled yet.</div>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName}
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
