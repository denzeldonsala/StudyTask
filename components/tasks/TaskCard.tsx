import Link from "next/link";
import { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: number) => void;
  onDelete: (task: Task) => void;
  formatDate: (dateStr: string) => string;
}

// Helper to check if a due date is earlier than today's date
export function isTaskOverdue(dueDateStr: string): boolean {
  if (!dueDateStr) return false;

  // Format today's date in local time as "YYYY-MM-DD"
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  return dueDateStr < todayStr;
}

export default function TaskCard({
  task,
  onToggleComplete,
  onDelete,
  formatDate,
}: TaskCardProps) {
  // A task is overdue only if it is NOT completed and its due date is in the past
  const isOverdue = !task.completed && isTaskOverdue(task.dueDate);

  return (
    <div
      className={`bg-white border rounded-xl p-4 sm:px-5 sm:py-4 shadow-sm md:grid md:grid-cols-[44px_2.5fr_2fr_1.5fr_1.2fr_130px] md:items-center flex flex-col gap-2.5 transition-all ${
        isOverdue
          ? "border-red-200 hover:border-red-300"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {/* Checkbox Toggle */}
      <div>
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={`Toggle completion for ${task.title}`}
          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
            task.completed
              ? "bg-[#5550be] border-[#5550be] text-white text-xs font-bold"
              : isOverdue
              ? "bg-white border-red-300 hover:border-red-500"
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
            : isOverdue
            ? "text-red-950 font-semibold"
            : "text-[#0b114d] font-semibold"
        }`}
      >
        {task.title}
      </div>

      {/* Subject */}
      <div className="text-sm text-slate-500">{task.subject}</div>

      {/* Due Date: Highlighted in red if overdue */}
      <div
        className={`text-sm font-medium ${
          isOverdue ? "text-red-600 font-semibold" : "text-[#0b114d]"
        }`}
      >
        {formatDate(task.dueDate)}
      </div>

      {/* Status Badge: Completed (Green), Overdue (Red), or Pending (Yellow) */}
      <div>
        {task.completed ? (
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            Completed
          </span>
        ) : isOverdue ? (
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
            Overdue
          </span>
        ) : (
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            Pending
          </span>
        )}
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
          onClick={() => onDelete(task)}
          className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
