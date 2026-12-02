"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Schedule } from "@/types/schedule";
import { DAYS_OF_WEEK } from "@/utils/scheduleTime";
import { getSchedules, saveSchedules } from "@/utils/scheduleStorage";
import ScheduleCard from "@/components/schedules/ScheduleCard";
import styles from "./ScheduleList.module.css";

export default function ScheduleList() {
  // STATE: data that makes React redraw the screen when it changes.
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // The schedule waiting for delete confirmation (null = popup closed).
  const [scheduleToDelete, setScheduleToDelete] = useState<Schedule | null>(null);

  // Runs ONCE when the page opens: localStorage first, JSON file as fallback.
  useEffect(() => {
    async function loadSchedules() {
      try {
        const data = await getSchedules();
        setSchedules(data);
      } catch (error) {
        console.error("Could not load schedules:", error);
        setErrorMessage("Sorry, we could not load your class schedules. Please refresh the page.");
      } finally {
        setIsLoading(false);
      }
    }

    loadSchedules();
  }, []);

  // DELETE: keep every schedule EXCEPT the chosen one, then save.
  const handleConfirmDelete = () => {
    if (!scheduleToDelete) return;
    const updated = schedules.filter((s) => s.id !== scheduleToDelete.id);
    setSchedules(updated);   // update the screen
    saveSchedules(updated);  // update localStorage
    setScheduleToDelete(null); // close the popup
  };

  // Sort a COPY: by day of the week, then by start time.
  const sortedSchedules = [...schedules].sort((a, b) => {
    const dayDifference = DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day);
    if (dayDifference !== 0) return dayDifference;
    return a.startTime.localeCompare(b.startTime);
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Class Schedule</h1>
          <p className={styles.subtitle}>Your weekly classes, day by day.</p>
        </div>
        <Link href="/schedules/form" className={styles.addButton}>
          + Add Schedule
        </Link>
      </div>

      {isLoading ? (
        <div className={styles.messageBox}>Loading schedules...</div>
      ) : errorMessage ? (
        <div className={styles.errorBox}>{errorMessage}</div>
      ) : sortedSchedules.length === 0 ? (
        <div className={styles.messageBox}>
          <h2 className={styles.emptyTitle}>No schedules yet</h2>
          <p>Add your first class schedule to get started.</p>
          <Link href="/schedules/form" className={styles.addButton}>
            + Add Schedule
          </Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {sortedSchedules.map((schedule) => (
            <ScheduleCard
              key={schedule.id}
              schedule={schedule}
              onDelete={setScheduleToDelete}
            />
          ))}
        </ul>
      )}

      {/* Delete confirmation popup: only drawn when scheduleToDelete has a value */}
      {scheduleToDelete && (
        <div className={styles.overlay}>
          <div className={styles.modal} role="dialog" aria-modal="true">
            <h2 className={styles.modalTitle}>Delete Schedule</h2>
            <p className={styles.modalText}>
              Are you sure you want to delete <strong>{scheduleToDelete.subject}</strong> on{" "}
              {scheduleToDelete.day}? This cannot be undone.
            </p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setScheduleToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.confirmDeleteButton}
                onClick={handleConfirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
