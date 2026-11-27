// Define the TypeScript interface for a Task
// This matches the data structure in public/tasks.json and localStorage

export interface Task {
  id: number;
  title: string;
  subject: string;
  dueDate: string; // Stored in YYYY-MM-DD format (e.g., "2026-11-20")
  completed: boolean;
}
