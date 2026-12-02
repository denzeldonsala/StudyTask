// Small helper values and functions for the Class Schedule module.

// The days shown in the form's dropdown. The order here is also the
// order used to sort the schedule list (Monday first).
export const DAYS_OF_WEEK: string[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Turns "13:00" into "1:00 PM" so it is easy to read.
export function formatTime(time: string): string {
  if (!time) return "";
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${suffix}`;
}
