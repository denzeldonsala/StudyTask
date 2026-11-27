"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Task } from "@/types/task";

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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0b114d] tracking-tight">Tasks</h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            Track what you need to finish and when it is due.
          </p>
        </div>
        <div>
          <Link
            href="/tasks/form"
            className="bg-[#5550be] hover:bg-[#4742a7] text-white px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            + Add Task
          </Link>
        </div>
      </div>

      {/* Error Message if any */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {errorMessage}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2.5 mb-7">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-4 py-1.5 rounded-full text-sm transition-all ${
            filter === "all"
              ? "bg-[#5550be] text-white font-semibold"
              : "bg-white text-slate-600 border border-slate-300 hover:border-slate-400 hover:text-slate-800 font-medium"
          }`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setFilter("pending")}
          className={`px-4 py-1.5 rounded-full text-sm transition-all ${
            filter === "pending"
              ? "bg-[#5550be] text-white font-semibold"
              : "bg-white text-slate-600 border border-slate-300 hover:border-slate-400 hover:text-slate-800 font-medium"
          }`}
        >
          Pending
        </button>
        <button
          type="button"
          onClick={() => setFilter("completed")}
          className={`px-4 py-1.5 rounded-full text-sm transition-all ${
            filter === "completed"
              ? "bg-[#5550be] text-white font-semibold"
              : "bg-white text-slate-600 border border-slate-300 hover:border-slate-400 hover:text-slate-800 font-medium"
          }`}
        >
          Completed
        </button>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center mt-3">
          <p className="text-sm text-slate-500">Loading academic tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center mt-3">
          <h3 className="text-lg font-semibold text-[#0b114d] mb-2">No tasks found</h3>
          <p className="text-sm text-slate-500 mb-5">
            {filter === "all"
              ? "You don't have any academic tasks yet. Click below to add your first task!"
              : `There are currently no ${filter} tasks.`}
          </p>
          <Link
            href="/tasks/form"
            className="bg-[#5550be] hover:bg-[#4742a7] text-white px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            + Add Task
          </Link>
        </div>
      ) : (
        /* Task List Table */
        <div>
          {/* Table Header Labels (Desktop) */}
          <div className="hidden md:grid grid-cols-[44px_2.5fr_2fr_1.5fr_1.2fr_130px] items-center px-5 mb-3 text-xs font-semibold text-slate-500">
            <span aria-hidden="true"></span>
            <span>Task</span>
            <span>Subject</span>
            <span>Due date</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          {/* List of Tasks */}
          <div className="flex flex-col gap-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 sm:px-5 sm:py-4.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-sm transition-all md:grid md:grid-cols-[44px_2.5fr_2fr_1.5fr_1.2fr_130px] md:items-center flex flex-col gap-3"
              >
                {/* Custom Checkbox Toggle */}
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task.id)}
                    aria-label={`Mark "${task.title}" as ${
                      task.completed ? "pending" : "completed"
                    }`}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer transition-colors ${
                      task.completed
                        ? "bg-[#5550be] border-[#5550be] text-white text-xs font-bold"
                        : "bg-white border-slate-300 hover:border-[#5550be]"
                    }`}
                  >
                    {task.completed && <span>✓</span>}
                  </button>
                </div>

                {/* Title */}
                <div
                  className={`text-sm sm:text-[15px] pr-2 break-words ${
                    task.completed
                      ? "text-slate-400 font-normal"
                      : "text-[#0b114d] font-semibold"
                  }`}
                >
                  {task.title}
                </div>

                {/* Subject */}
                <div className="text-sm text-slate-500">{task.subject}</div>

                {/* Due Date */}
                <div className="text-sm font-medium text-[#0b114d]">
                  {formatDate(task.dueDate)}
                </div>

                {/* Status Badge */}
                <div>
                  <span
                    className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold ${
                      task.completed
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>
                </div>

                {/* Actions: Edit and Delete */}
                <div className="flex items-center justify-start md:justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <Link
                    href={`/tasks/form?id=${task.id}`}
                    className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-white border border-slate-300 text-[#0b114d] hover:bg-slate-50 hover:border-slate-400 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors"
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
