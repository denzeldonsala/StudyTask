// Describes what ONE class schedule looks like.
// It matches the data in public/schedules.json and in localStorage.

export interface Schedule {
  id: number;
  subject: string;
  day: string;       // "Monday", "Tuesday", ...
  startTime: string; // 24-hour "HH:MM", e.g. "08:00"
  endTime: string;   // 24-hour "HH:MM", e.g. "10:00"
}
