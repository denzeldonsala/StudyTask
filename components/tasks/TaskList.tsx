"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Task } from "@/types/task";
import TaskCard, { isTaskOverdue } from "@/components/tasks/TaskCard";

const STORAGE_KEY = "studytask_tasks";

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "completed" | "overdue">("all");
  const [isLoading, setIsLoading] = useState(true);

  // Modal state: holds the task to delete (null when closed)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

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

  // Confirm and execute task deletion
  const handleConfirmDelete = () => {
    if (!taskToDelete) return;
    const updated = tasks.filter((task) => task.id !== taskToDelete.id);
    saveTasks(updated);
    setTaskToDelete(null); // Close modal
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
    const isOverdue = !task.completed && isTaskOverdue(task.dueDate);

    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    if (filter === "overdue") return isOverdue;
    return true; // "all"
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Header: Title, Subtitle, and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0b114d]">Tasks</h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            Track what you need to finish and when it is due.
          </p>
        </div>
        <Link
          href="/tasks/form"
          className="w-full sm:w-auto justify-center bg-[#5550be] hover:bg-[#4742a7] text-white px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          + Add Task
        </Link>
      </div>

      {/* Filter Tabs: All, Pending, Completed, Overdue */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-6 sm:mb-7">
        {(["all", "pending", "completed", "overdue"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm capitalize transition-all ${
              filter === tab
                ? tab === "overdue"
                  ? "bg-red-600 text-white font-semibold"
                  : "bg-[#5550be] text-white font-semibold"
                : "bg-white text-slate-600 border border-slate-300 hover:border-slate-400 font-medium"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content: Loading State, Empty State, or Task List */}
      {isLoading ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 sm:p-12 text-center text-slate-500">
          Loading tasks...
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 sm:p-12 text-center">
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

          {/* Render each task with TaskCard */}
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onDelete={setTaskToDelete}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 sm:p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0b114d] mb-2">Delete Task</h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed break-words">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                &ldquo;{taskToDelete.title}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setTaskToDelete(null)}
                className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors"
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
