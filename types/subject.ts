// Define the TypeScript interface for a Subject
// This matches the data structure in public/subjects.json and localStorage

export interface Subject {
  id: number;
  name: string;
  code: string;
  instructor: string;
}
