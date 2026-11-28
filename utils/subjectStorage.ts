import { Subject } from "@/types/subject";

// localStorage key for the Subject Management module
export const SUBJECTS_STORAGE_KEY = "studytask_subjects";

// Save the full subject list to localStorage
export function saveSubjects(subjects: Subject[]): void {
  localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects));
}

// Load subjects: saved data in localStorage first, otherwise public/subjects.json.
// Only call this inside useEffect or an event handler (localStorage is browser-only).
export async function loadSubjects(): Promise<Subject[]> {
  // 1. If saved subjects exist, use them (even an empty list counts as saved)
  const saved = localStorage.getItem(SUBJECTS_STORAGE_KEY);
  if (saved !== null) {
    try {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed as Subject[];
      }
    } catch {
      // Saved data is broken, so fall through and use the starter data
    }
  }

  // 2. Otherwise fetch the starter data and save it
  const response = await fetch("/subjects.json");
  if (!response.ok) {
    throw new Error("Could not load subjects.json");
  }
  const initialSubjects: Subject[] = await response.json();
  saveSubjects(initialSubjects);
  return initialSubjects;
}
