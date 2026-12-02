// Reading and saving schedules. Used by BOTH the list page and the form page,
// so the loading rules live in one place.

import { Schedule } from "@/types/schedule";

export const STORAGE_KEY = "studytask_schedules";

// Gets the schedules. Call this ONLY inside useEffect or an event handler
// (localStorage only exists in the browser).
// Rule 1: use what is saved in localStorage.
// Rule 2: if nothing is saved yet, fetch public/schedules.json and save a copy.
export async function getSchedules(): Promise<Schedule[]> {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved !== null) {
    try {
      return JSON.parse(saved) as Schedule[];
    } catch {
      // Damaged saved text: ignore it and use the JSON file below.
    }
  }

  const response = await fetch("/schedules.json");
  if (!response.ok) {
    throw new Error("Server answered with status " + response.status);
  }
  const initialSchedules: Schedule[] = await response.json();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSchedules));
  return initialSchedules;
}

// Saves the whole list to localStorage.
export function saveSchedules(schedules: Schedule[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
}
