export const appointmentZone = "America/Los_Angeles";

export type Appointment = {
  date: string;
  time: string;
  timeZone: typeof appointmentZone;
};

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: appointmentZone, year: "numeric", month: "2-digit", day: "2-digit",
});
const dateKey = (value: Date) => value.toISOString().slice(0, 10);
const toDate = (key: string) => new Date(`${key}T12:00:00Z`);

export function mockAvailability(now = new Date()) {
  const parts = dateFormatter.formatToParts(now);
  const today = ["year", "month", "day"].map((part) => parts.find(({ type }) => type === part)?.value).join("-");
  const cursor = toDate(today);
  return Array.from({ length: 21 }, (_, index) => {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const weekday = cursor.getUTCDay();
    return {
      date: dateKey(cursor),
      times: weekday === 0 || weekday === 6 ? []
        : index % 3 === 0 ? ["09:00", "11:00", "14:30"] : ["10:00", "13:00", "15:30"],
    };
  }).filter(({ times }) => times.length);
}

export function isAvailable(appointment: Appointment | undefined, now = new Date()) {
  return !!appointment && appointment.timeZone === appointmentZone &&
    mockAvailability(now).some(({ date, times }) => date === appointment.date && times.includes(appointment.time));
}

export function formatDate(key: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: appointmentZone }).format(toDate(key));
}

export function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

export function formatAppointment(appointment: Appointment) {
  return `${formatDate(appointment.date, { weekday: "long", month: "long", day: "numeric" })} at ${formatTime(appointment.time)} Pacific`;
}
