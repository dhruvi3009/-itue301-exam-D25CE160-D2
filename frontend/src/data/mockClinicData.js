export const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const INITIAL_DOCTORS = [
  {
    _id: 'doc-1',
    name: 'Dr. Ananya Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    _id: 'doc-2',
    name: 'Dr. Rohan Desai',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: 'doc-3',
    name: 'Dr. Kavita Nair',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: false,
  },
];

export const INITIAL_APPOINTMENTS = [
  {
    _id: 'appt-1',
    appointmentNo: 'MS1733640101',
    doctorName: 'Dr. Rohan Desai',
    date: '2026-12-10T00:00:00.000Z',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    _id: 'appt-2',
    appointmentNo: 'MS1733640202',
    doctorName: 'Dr. Ananya Mehta',
    date: '2026-12-09T00:00:00.000Z',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 800,
  },
  {
    _id: 'appt-3',
    appointmentNo: 'MS1733640303',
    doctorName: 'Dr. Rohan Desai',
    date: '2026-12-07T00:00:00.000Z',
    timeSlot: '10:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 500,
  },
];
