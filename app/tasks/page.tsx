"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Task } from "@/types/task";
import styles from "./tasks.module.css";

const STORAGE_KEY = "studytask_tasks";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Load tasks on initial mount
  useEffect(() => {
    // 1. Check if localStorage already has data for studytask_tasks
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData !== null) {
      // Key exists in localStorage (could be populated or an empty array [])
      try {
        const parsedTasks: Task[] = JSON.parse(savedData);
        setTasks(parsedTasks);
      } catch (err) {
        console.error("Error parsing tasks from localStorage:", err);
        setErrorMessage("Failed to read saved tasks. Reinitializing with defaults.");
        setTasks([]);
      } finally {
        setIsLoading(false);
      }
    } else {
      // 2. No saved records exist in localStorage -> load initial JSON data from public/tasks.json
      fetch("/tasks.json")
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Failed to fetch tasks: ${response.statusText}`);
          }
          return response.json();
        })
        .then((initialTasks: Task[]) => {
          setTasks(initialTasks);
          // Save the initial data into localStorage so subsequent sessions keep changes
          localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks));
        })
        .catch((error) => {
          console.error("Fetch error:", error);
          setErrorMessage("Could not load initial tasks. Please check your connection.");
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, []);

  // Toggle completion status (pending <-> completed)
  const handleToggleComplete = (id: number) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
  };

  // Delete a task
  const handleDeleteTask = (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this task?");
    if (!confirmDelete) return;

    const updatedTasks = tasks.filter((task) => task.id !== id);
    setTasks(updatedTasks);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
  };

  // Helper function to format date string (e.g., "2026-11-20" -> "Nov 20, 2026")
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;

    const [year, month, day] = parts;
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const monthIndex = parseInt(month, 10) - 1;
    const monthLabel = monthNames[monthIndex] || month;

    return `${monthLabel} ${parseInt(day, 10)}, ${year}`;
  };

  // Filter tasks based on current filter state
  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true; // "all"
  });

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Tasks</h1>
          <p className={styles.subtitle}>Track what you need to finish and when it is due.</p>
        </div>
        <Link href="/tasks/form" className={styles.addButton}>
          + Add Task
        </Link>
      </div>

      {/* Error Message if any */}
      {errorMessage && <div className={styles.errorMessage}>{errorMessage}</div>}

      {/* Filter Tabs */}
      <div className={styles.filterRow}>
        <button
          type="button"
          className={`${styles.filterButton} ${filter === "all" ? styles.activeFilter : ""}`}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          type="button"
          className={`${styles.filterButton} ${filter === "pending" ? styles.activeFilter : ""}`}
          onClick={() => setFilter("pending")}
        >
          Pending
        </button>
        <button
          type="button"
          className={`${styles.filterButton} ${filter === "completed" ? styles.activeFilter : ""}`}
          onClick={() => setFilter("completed")}
        >
          Completed
        </button>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className={styles.messageCard}>
          <p className={styles.messageText}>Loading academic tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        /* Empty State */
        <div className={styles.messageCard}>
          <h3 className={styles.messageTitle}>No tasks found</h3>
          <p className={styles.messageText}>
            {filter === "all"
              ? "You don't have any academic tasks yet. Click below to add your first task!"
              : `There are currently no ${filter} tasks.`}
          </p>
          <Link href="/tasks/form" className={styles.addButton}>
            + Add Task
          </Link>
        </div>
      ) : (
        /* Task List Table */
        <div>
          {/* Table Header Labels */}
          <div className={styles.tableHeader}>
            <span aria-hidden="true"></span>
            <span>Task</span>
            <span>Subject</span>
            <span>Due date</span>
            <span>Status</span>
            <span style={{ textAlign: "right" }}>Actions</span>
          </div>

          {/* List of Tasks */}
          <div className={styles.taskList}>
            {filteredTasks.map((task) => (
              <div key={task.id} className={styles.taskCard}>
                {/* Custom Checkbox Toggle */}
                <div className={styles.checkboxContainer}>
                  <button
                    type="button"
                    className={`${styles.customCheckbox} ${
                      task.completed ? styles.customCheckboxChecked : ""
                    }`}
                    onClick={() => handleToggleComplete(task.id)}
                    aria-label={`Mark "${task.title}" as ${
                      task.completed ? "pending" : "completed"
                    }`}
                  >
                    {task.completed && <span className={styles.checkIcon}>✓</span>}
                  </button>
                </div>

                {/* Title */}
                <div
                  className={`${styles.taskTitle} ${
                    task.completed ? styles.taskTitleCompleted : ""
                  }`}
                >
                  {task.title}
                </div>

                {/* Subject */}
                <div className={styles.taskSubject}>{task.subject}</div>

                {/* Due Date */}
                <div className={styles.taskDueDate}>{formatDate(task.dueDate)}</div>

                {/* Status Badge */}
                <div>
                  <span
                    className={`${styles.statusBadge} ${
                      task.completed ? styles.statusCompleted : styles.statusPending
                    }`}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>
                </div>

                {/* Actions: Edit and Delete */}
                <div className={styles.actions}>
                  <Link href={`/tasks/form?id=${task.id}`} className={styles.editButton}>
                    Edit
                  </Link>
                  <button
                    type="button"
                    className={styles.deleteButton}
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
