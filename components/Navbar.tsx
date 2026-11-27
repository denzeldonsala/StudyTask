"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();

  // Highlight Tasks tab if we are anywhere in /tasks
  const isTasksActive = pathname.startsWith("/tasks");

  return (
    <header className={styles.navbar}>
      <Link href="/tasks" className={styles.brand}>
        <div className={styles.logoIcon}>S</div>
        <span className={styles.brandName}>StudyTask</span>
      </Link>

      <nav>
        <ul className={styles.navLinks}>
          <li>
            <Link
              href="/tasks"
              className={`${styles.navLink} ${isTasksActive ? styles.activeNavLink : ""}`}
            >
              Tasks
            </Link>
          </li>
          <li>
            <Link href="/subjects" className={styles.navLink}>
              Subjects
            </Link>
          </li>
          <li>
            <Link href="/overview" className={styles.navLink}>
              Overview
            </Link>
          </li>
          <li>
            <Link href="/progress" className={styles.navLink}>
              Progress
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
