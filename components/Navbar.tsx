"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/tasks", label: "Tasks" },
  { href: "/subjects", label: "Subjects" },
  { href: "/schedules", label: "Schedules" },
  { href: "/overview", label: "Overview" },
  { href: "/progress", label: "Progress" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full bg-[#0c124e]">
      <div className="px-4 sm:px-10 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <Link
          href="/tasks"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 sm:gap-3 no-underline shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#b8c4f5] text-[#0c124e] font-extrabold text-lg flex items-center justify-center">
            S
          </div>
          <span className="text-white font-bold text-lg tracking-tight">StudyTask</span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden sm:block" aria-label="Primary navigation">
          <ul className="flex items-center gap-2 md:gap-5 list-none m-0 p-0">
            {NAV_LINKS.map(({ href, label }) => {
              const isActive = pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={`px-3 md:px-3.5 py-1.5 rounded-full text-sm transition-colors ${
                      isActive
                        ? "bg-[#4949a3] text-white font-semibold"
                        : "text-slate-300 hover:text-white font-medium"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="sm:hidden p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-white/10 px-4 py-3" aria-label="Mobile navigation">
          <ul className="flex flex-col gap-1.5 list-none m-0 p-0">
            {NAV_LINKS.map(({ href, label }) => {
              const isActive = pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className={`block px-3.5 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-[#4949a3] text-white font-semibold"
                        : "text-slate-200 hover:bg-white/10 hover:text-white font-medium"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}