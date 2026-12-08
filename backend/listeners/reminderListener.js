const appointmentEvents = require('../events/appointmentEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const dateStr = date ? new Date(date).toISOString().split('T')[0] : '';

    console.log(
      `[REMINDER] start [${new Date().toISOString()}] Sending SMS for ${appointmentNo} (${doctorName} on ${dateStr} at ${timeSlot})`
    );

    await delay(2000);

    console.log(
      `[REMINDER] done [${new Date().toISOString()}] SMS reminder delivered for ${appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error [${new Date().toISOString()}]:`, err.message);
  }
});
