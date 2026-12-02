"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  // Highlight Tasks tab if we are anywhere in /tasks
  const isTasksActive = pathname.startsWith("/tasks");

  // Highlight Schedules tab if we are anywhere in /schedules
  const isSchedulesActive = pathname.startsWith("/schedules");

  return (
    <header className="w-full bg-[#0c124e] px-4 sm:px-10 h-16 flex items-center justify-between">
      {/* Brand / Logo */}
      <Link href="/tasks" className="flex items-center gap-3 no-underline">
        <div className="w-8 h-8 rounded-lg bg-[#b8c4f5] text-[#0c124e] font-extrabold text-lg flex items-center justify-center">
          S
        </div>
        <span className="text-white font-bold text-lg tracking-tight">StudyTask</span>
      </Link>

      {/* Navigation Links */}
      <nav>
        <ul className="flex items-center gap-2 sm:gap-6 list-none m-0 p-0">
          <li>
            <Link
              href="/tasks"
              className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                isTasksActive
                  ? "bg-[#4949a3] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Tasks
            </Link>
          </li>
          <li>
            <Link
              href="/subjects"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Subjects
            </Link>
          </li>
          <li>
            <Link
              href="/schedules"
              className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                isSchedulesActive
                  ? "bg-[#4949a3] text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Schedules
            </Link>
          </li>
          <li>
            <Link
              href="/overview"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Overview
            </Link>
          </li>
          <li>
            <Link
              href="/progress"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Progress
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}