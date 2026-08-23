export function getAppointmentSlotKey(
  doctorId: string,
  appointmentDate: Date,
  time: string
) {
  const date = appointmentDate.toISOString().slice(0, 10);
  const normalizedTime = time.trim().toUpperCase().replace(/\s+/g, " ");

  return `${doctorId}:${date}:${normalizedTime}`;
}

export function getReleasedAppointmentSlotKey(appointmentId: string) {
  return `released:${appointmentId}`;
}

export function timeToMinutes(time: string) {
  const value = time.trim().toUpperCase();
  const match = value.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3];
  if (minute > 59 || (period ? hour < 1 || hour > 12 : hour > 23)) return null;
  if (period) {
    hour %= 12;
    if (period === "PM") hour += 12;
  }
  return hour * 60 + minute;
}
