"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Task } from "@/types/task";
import styles from "./form.module.css";

const STORAGE_KEY = "studytask_tasks";

function TaskFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Check if an "id" query parameter is provided (e.g. /tasks/form?id=1)
  const idParam = searchParams.get("id");
  const isEditMode = Boolean(idParam);
  const taskId = idParam ? parseInt(idParam, 10) : null;

  // Form input states (controlled inputs)
  const [title, setTitle] = useState<string>("");
  const [subject, setSubject] = useState<string>("");
  const [dueDate, setDueDate] = useState<string>("");
  const [completed, setCompleted] = useState<boolean>(false);

  // Validation errors state
  const [errors, setErrors] = useState<{
    title?: string;
    subject?: string;
    dueDate?: string;
  }>({});

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [taskNotFound, setTaskNotFound] = useState<boolean>(false);

  // Load existing data if editing
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const existingTasks: Task[] = savedData ? JSON.parse(savedData) : [];

    if (isEditMode && taskId !== null) {
      // Find the specific task to edit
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

  // Form validation function
  const validateForm = (): boolean => {
    const newErrors: { title?: string; subject?: string; dueDate?: string } = {};

    if (!title.trim()) {
      newErrors.title = "Task title is required.";
    }

    if (!subject.trim()) {
      newErrors.subject = "Subject is required.";
    }

    if (!dueDate) {
      newErrors.dueDate = "Due date is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Retrieve current tasks from localStorage
    const savedData = localStorage.getItem(STORAGE_KEY);
    const existingTasks: Task[] = savedData ? JSON.parse(savedData) : [];

    if (isEditMode && taskId !== null) {
      // Update existing task, preserving completion status unless changed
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
      // Create new task with default completed status: false
      const newId =
        existingTasks.length > 0
          ? Math.max(...existingTasks.map((t) => t.id)) + 1
          : 1;

      const newTask: Task = {
        id: newId,
        title: title.trim(),
        subject: subject.trim(),
        dueDate,
        completed: false, // Default completion status is false (Pending)
      };

      const updatedTasks = [...existingTasks, newTask];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
    }

    // Navigate back to the Task List Page
    router.push("/tasks");
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.subtitle}>Loading task details...</p>
        </div>
      </div>
    );
  }

  if (taskNotFound) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.notFoundMessage}>
            <h2 className={styles.notFoundTitle}>Task Not Found</h2>
            <p className={styles.notFoundText}>
              The task you are trying to edit does not exist or has been deleted.
            </p>
            <Link href="/tasks" className={styles.cancelButton}>
              Return to Tasks
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>{isEditMode ? "Edit Task" : "Add Task"}</h1>
        <p className={styles.subtitle}>
          {isEditMode
            ? "Update the task details, then save your changes."
            : "Enter the task details, then save."}
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {/* Task Title */}
          <div className={styles.formGroup}>
            <label htmlFor="taskTitle" className={styles.label}>
              Task Title
            </label>
            <input
              id="taskTitle"
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
              placeholder="e.g. Finish React lab activity"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
            />
            {errors.title && <span className={styles.fieldError}>{errors.title}</span>}
          </div>

          {/* Subject (Simple Text Input as required) */}
          <div className={styles.formGroup}>
            <label htmlFor="taskSubject" className={styles.label}>
              Subject
            </label>
            <input
              id="taskSubject"
              type="text"
              className={`${styles.input} ${errors.subject ? styles.inputError : ""}`}
              placeholder="e.g. Web Development"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
              }}
            />
            {errors.subject && <span className={styles.fieldError}>{errors.subject}</span>}
          </div>

          {/* Due Date */}
          <div className={styles.formGroup}>
            <label htmlFor="taskDueDate" className={styles.label}>
              Due Date
            </label>
            <input
              id="taskDueDate"
              type="date"
              className={`${styles.input} ${errors.dueDate ? styles.inputError : ""}`}
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
              }}
            />
            {errors.dueDate && <span className={styles.fieldError}>{errors.dueDate}</span>}
          </div>

          {/* If in Edit Mode, allow toggling completion status */}
          {isEditMode && (
            <div className={styles.statusRow}>
              <input
                id="taskStatus"
                type="checkbox"
                className={styles.statusCheckbox}
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
              />
              <label htmlFor="taskStatus" className={styles.statusLabel}>
                Mark as Completed
              </label>
            </div>
          )}

          {/* Form Actions */}
          <div className={styles.buttonGroup}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => router.push("/tasks")}
            >
              Cancel
            </button>
            <button type="submit" className={styles.saveButton}>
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
        <div className={styles.container}>
          <div className={styles.card}>
            <p className={styles.subtitle}>Loading form...</p>
          </div>
        </div>
      }
    >
      <TaskFormContent />
    </Suspense>
  );
}
