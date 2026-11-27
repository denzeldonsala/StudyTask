"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Task } from "@/types/task";

const STORAGE_KEY = "studytask_tasks";

function TaskFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Detect ?id= query parameter
  const idParam = searchParams.get("id");
  const isEditMode = Boolean(idParam);
  const taskId = idParam ? parseInt(idParam, 10) : null;

  const [title, setTitle] = useState<string>("");
  const [subject, setSubject] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>("");
  const [completed, setCompleted] = useState<boolean>(false);

  const [errors, setErrors] = useState<{
    title?: string;
    subject?: string;
    dueDate?: string;
  }>({});

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [taskNotFound, setTaskNotFound] = useState<boolean>(false);

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const existingTasks: Task[] = savedData ? JSON.parse(savedData) : [];

    if (isEditMode && taskId !== null) {
      const taskToEdit = existingTasks.find((task) => task.id === taskId);
      if (taskToEdit) {
        setTitle(taskToEdit.title);
        setSubject(taskToEdit.subject);
        setDueDate(taskToEdit.dueDate);
        setCompleted(taskToEdit.completed);
      } else {
        setTaskNotFound(true);
      }
    }

    setIsLoading(false);
  }, [isEditMode, taskId]);

  const validateForm = (): boolean => {
    const newErrors: { title?: string; subject?: string; dueDate?: string } = {};
    if (!title.trim()) newErrors.title = "Task title is required.";
    if (!subject.trim()) newErrors.subject = "Subject is required.";
    if (!dueDate) newErrors.dueDate = "Due date is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const savedData = localStorage.getItem(STORAGE_KEY);
    const existingTasks: Task[] = savedData ? JSON.parse(savedData) : [];

    if (isEditMode && taskId !== null) {
      const updatedTasks = existingTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: title.trim(),
              subject: subject.trim(),
              dueDate,
              completed,
            }
          : task
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
    } else {
      const newId =
        existingTasks.length > 0
          ? Math.max(...existingTasks.map((t) => t.id)) + 1
          : 1;

      const newTask: Task = {
        id: newId,
        title: title.trim(),
        subject: subject.trim(),
        dueDate,
        completed: false, // Default: Pending
      };

      const updatedTasks = [...existingTasks, newTask];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
    }

    router.push("/tasks");
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm text-center">
          <p className="text-sm text-slate-500">Loading task details...</p>
        </div>
      </div>
    );
  }

  if (taskNotFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm text-center">
          <h2 className="text-xl font-bold text-[#0b114d] mb-2">Task Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">
            The task you are trying to edit does not exist or has been deleted.
          </p>
          <Link
            href="/tasks"
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition-colors inline-block"
          >
            Return to Tasks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
        <h1 className="text-2xl sm:text-[26px] font-bold text-[#0b114d] tracking-tight">
          {isEditMode ? "Edit Task" : "Add Task"}
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-7">
          {isEditMode
            ? "Update the task details, then save your changes."
            : "Enter the task details, then save."}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          {/* Task Title */}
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
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              className={`w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:ring-2 ${
                errors.title
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-slate-300 focus:border-[#5550be] focus:ring-[#5550be]/15"
              }`}
            />
            {errors.title && <span className="text-xs text-red-600">{errors.title}</span>}
          </div>

          {/* Subject (Simple Text Input) */}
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
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
              }}
              className={`w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:ring-2 ${
                errors.subject
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-slate-300 focus:border-[#5550be] focus:ring-[#5550be]/15"
              }`}
            />
            {errors.subject && <span className="text-xs text-red-600">{errors.subject}</span>}
          </div>

          {/* Due Date */}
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
                if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
              }}
              className={`w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white text-slate-800 outline-none transition-all focus:ring-2 ${
                errors.dueDate
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-slate-300 focus:border-[#5550be] focus:ring-[#5550be]/15"
              }`}
            />
            {errors.dueDate && <span className="text-xs text-red-600">{errors.dueDate}</span>}
          </div>

          {/* Completion Status Toggle (Visible in Edit Mode) */}
          {isEditMode && (
            <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-lg mt-1">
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

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 mt-4 pt-2">
            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#5550be] hover:bg-[#4742a7] text-white shadow-sm transition-colors"
            >
              {isEditMode ? "Save Changes" : "Save Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TaskFormPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm text-center">
            <p className="text-sm text-slate-500">Loading form...</p>
          </div>
        </div>
      }
    >
      <TaskFormContent />
    </Suspense>
  );
}
