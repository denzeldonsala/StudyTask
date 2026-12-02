"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Task } from "@/types/task";

const STORAGE_KEY = "studytask_tasks";

function TaskFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // If a ?id= query param is in the URL, we are in Edit Mode
  const idParam = searchParams.get("id");
  const taskId = idParam ? parseInt(idParam, 10) : null;
  const isEditMode = Boolean(taskId);

  // Controlled form inputs
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [completed, setCompleted] = useState(false);

  // Form error message
  const [errorMessage, setErrorMessage] = useState("");

  // Load task details when editing an existing task
  useEffect(() => {
    if (!isEditMode || !taskId) return;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const tasks: Task[] = JSON.parse(saved);
    const existingTask = tasks.find((t) => t.id === taskId);

    if (existingTask) {
      setTitle(existingTask.title);
      setSubject(existingTask.subject);
      setDueDate(existingTask.dueDate);
      setCompleted(existingTask.completed);
    }
  }, [isEditMode, taskId]);

  // Handle saving the task
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validate required fields
    if (!title.trim() || !subject.trim() || !dueDate) {
      setErrorMessage("Please fill in all fields (Task Title, Subject, and Due Date).");
      return;
    }

    // 2. Get current tasks from localStorage
    const saved = localStorage.getItem(STORAGE_KEY);
    const tasks: Task[] = saved ? JSON.parse(saved) : [];

    // 3. Either update existing task or create a new one
    if (isEditMode && taskId) {
      const updatedTasks = tasks.map((t) =>
        t.id === taskId
          ? { ...t, title: title.trim(), subject: subject.trim(), dueDate, completed }
          : t
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
    } else {
      const newTask: Task = {
        id: Date.now(),
        title: title.trim(),
        subject: subject.trim(),
        dueDate,
        completed: false, // Newly created tasks always default to Pending (false)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...tasks, newTask]));
    }

    // 4. Return to the Task List Page
    router.push("/tasks");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 sm:py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-10 shadow-sm">
        {/* Form Title & Subtitle */}
        <h1 className="text-xl sm:text-2xl font-bold text-[#0b114d]">
          {isEditMode ? "Edit Task" : "Add Task"}
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {isEditMode
            ? "Update the task details, then save your changes."
            : "Enter the task details, then save."}
        </p>

        {/* Validation Error Banner */}
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg text-sm mb-5">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Field 1: Task Title */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="taskTitle" className="text-sm font-semibold text-slate-800">
              Task Title
            </label>
            <input
              id="taskTitle"
              type="text"
              placeholder="e.g. Finish React lab activity"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrorMessage("");
              }}
              className="w-full min-w-0 px-3.5 py-2.5 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-[#5550be] transition-colors"
            />
          </div>

          {/* Field 2: Subject */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="taskSubject" className="text-sm font-semibold text-slate-800">
              Subject
            </label>
            <input
              id="taskSubject"
              type="text"
              placeholder="e.g. Web Development"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setErrorMessage("");
              }}
              className="w-full min-w-0 px-3.5 py-2.5 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-[#5550be] transition-colors"
            />
          </div>

          {/* Field 3: Due Date */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="taskDueDate" className="text-sm font-semibold text-slate-800">
              Due Date
            </label>
            <input
              id="taskDueDate"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setErrorMessage("");
              }}
              className="w-full min-w-0 px-3.5 py-2.5 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-[#5550be] transition-colors"
            />
          </div>

          {/* Field 4: Status Checkbox (only displayed in Edit Mode) */}
          {isEditMode && (
            <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
              <input
                id="taskStatus"
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="w-4 h-4 rounded text-[#5550be] accent-[#5550be] cursor-pointer"
              />
              <label htmlFor="taskStatus" className="text-sm font-medium text-slate-700 cursor-pointer">
                Mark as Completed
              </label>
            </div>
          )}

          {/* Action Buttons: Cancel and Save */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 mt-4 pt-2">
            <Link
              href="/tasks"
              className="w-full sm:w-auto text-center px-5 py-2.5 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#5550be] hover:bg-[#4742a7] text-white transition-colors"
            >
              {isEditMode ? "Save Changes" : "Save Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TaskForm() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading form...</div>}>
      <TaskFormContent />
    </Suspense>
  );
}
