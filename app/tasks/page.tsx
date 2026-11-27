"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Task } from "@/types/task";

const STORAGE_KEY = "studytask_tasks";

export default function TasksPage() {
  // State for task list, active filter, and loading status
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [isLoading, setIsLoading] = useState(true);

  // Load tasks on page load
  useEffect(() => {
    async function loadTasks() {
      const saved = localStorage.getItem(STORAGE_KEY);

      // 1. If saved tasks already exist in localStorage, use them
      if (saved !== null) {
        setTasks(JSON.parse(saved));
        setIsLoading(false);
        return;
      }

      // 2. Otherwise, fetch initial data from public/tasks.json
      try {
        const response = await fetch("/tasks.json");
        const initialTasks: Task[] = await response.json();
        setTasks(initialTasks);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks));
      } catch (error) {
        console.error("Could not load tasks.json:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadTasks();
  }, []);

  // Helper function to update state and localStorage together
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
  };

  // Toggle completed / pending
  const handleToggleComplete = (id: number) => {
    const updated = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks(updated);
  };

  // Delete a task
  const handleDeleteTask = (id: number) => {
    const confirmed = window.confirm("Are you sure you want to delete this task?");
    if (!confirmed) return;

    const updated = tasks.filter((task) => task.id !== id);
    saveTasks(updated);
  };

  // Format "2026-11-20" into "Nov 20, 2026"
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    return `${months[Number(month) - 1]} ${Number(day)}, ${year}`;
  };

  // Filter tasks based on selected tab
  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true; // "all"
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header: Title, Subtitle, and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#0b114d]">Tasks</h1>
          <p className="text-slate-500 mt-1">
            Track what you need to finish and when it is due.
          </p>
        </div>
        <Link
          href="/tasks/form"
          className="bg-[#5550be] hover:bg-[#4742a7] text-white px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          + Add Task
        </Link>
      </div>

      {/* Filter Tabs: All, Pending, Completed */}
      <div className="flex items-center gap-2.5 mb-7">
        {(["all", "pending", "completed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize transition-all ${
              filter === tab
                ? "bg-[#5550be] text-white font-semibold"
                : "bg-white text-slate-600 border border-slate-300 hover:border-slate-400 font-medium"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content: Loading State, Empty State, or Task List */}
      {isLoading ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-500">
          Loading tasks...
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center">
          <h3 className="text-lg font-semibold text-[#0b114d] mb-1">No tasks found</h3>
          <p className="text-sm text-slate-500 mb-4">
            {filter === "all"
              ? "You have no tasks saved yet. Add your first task to get started!"
              : `There are no ${filter} tasks right now.`}
          </p>
          <Link
            href="/tasks/form"
            className="bg-[#5550be] hover:bg-[#4742a7] text-white px-4 py-2 rounded-lg text-sm font-semibold inline-block"
          >
            + Add Task
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* Table Column Headers (visible on desktop) */}
          <div className="hidden md:grid grid-cols-[44px_2.5fr_2fr_1.5fr_1.2fr_130px] items-center px-5 mb-1 text-xs font-semibold text-slate-500">
            <span></span>
            <span>Task</span>
            <span>Subject</span>
            <span>Due date</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          {/* Task Cards */}
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 sm:px-5 sm:py-4 shadow-sm md:grid md:grid-cols-[44px_2.5fr_2fr_1.5fr_1.2fr_130px] md:items-center flex flex-col gap-2.5 transition-all"
            >
              {/* Checkbox Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => handleToggleComplete(task.id)}
                  aria-label={`Toggle completion for ${task.title}`}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    task.completed
                      ? "bg-[#5550be] border-[#5550be] text-white text-xs font-bold"
                      : "bg-white border-slate-300 hover:border-[#5550be]"
                  }`}
                >
                  {task.completed && "✓"}
                </button>
              </div>

              {/* Task Title */}
              <div
                className={`text-sm sm:text-base break-words pr-2 ${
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

              {/* Actions: Edit & Delete */}
              <div className="flex items-center md:justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                <Link
                  href={`/tasks/form?id=${task.id}`}
                  className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-slate-300 text-[#0b114d] hover:bg-slate-50 transition-colors"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteTask(task.id)}
                  className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
