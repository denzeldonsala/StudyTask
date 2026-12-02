"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Schedule } from "@/types/schedule";
import { DAYS_OF_WEEK } from "@/utils/scheduleTime";
import { getSchedules, saveSchedules } from "@/utils/scheduleStorage";
import styles from "./ScheduleForm.module.css";

// Holds one error message per field. An empty string means "no error".
interface FormErrors {
  subject: string;
  day: string;
  startTime: string;
  endTime: string;
}

const NO_ERRORS: FormErrors = { subject: "", day: "", startTime: "", endTime: "" };

function ScheduleFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ADD or EDIT? If the URL has ?id=3 we are editing. Otherwise we are adding.
  const idParam = searchParams.get("id");
  const editId = idParam ? Number(idParam) : null;
  const isEditMode = editId !== null && !Number.isNaN(editId);

  // CONTROLLED FORM: each input's value comes from state,
  // and typing updates the state through onChange.
  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [isLoading, setIsLoading] = useState(isEditMode); // only wait when editing
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // EDIT MODE: find the schedule and fill the form with its values.
  useEffect(() => {
    if (!isEditMode) return;

    async function loadSchedule() {
      try {
        const all = await getSchedules();
        const existing = all.find((s) => s.id === editId);
        if (existing) {
          setSubject(existing.subject);
          setDay(existing.day);
          setStartTime(existing.startTime);
          setEndTime(existing.endTime);
        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error("Could not load schedule:", error);
        setLoadError("Sorry, we could not load this schedule.");
      } finally {
        setIsLoading(false);
      }
    }

    loadSchedule();
  }, [isEditMode, editId]);

  // VALIDATION: returns the errors found (all empty = form is valid).
  const validate = (): FormErrors => {
    const found: FormErrors = { ...NO_ERRORS };

    if (!subject.trim()) found.subject = "Subject name is required.";
    if (!day) found.day = "Please choose a day.";
    if (!startTime) found.startTime = "Start time is required.";
    if (!endTime) found.endTime = "End time is required.";

    // "HH:MM" text compares correctly: "09:00" < "10:30".
    if (startTime && endTime && endTime <= startTime) {
      found.endTime = "End time must be later than start time.";
    }
    return found;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // stop the browser from reloading the page

    const found = validate();
    setErrors(found);
    if (found.subject || found.day || found.startTime || found.endTime) {
      return; // stop: there is at least one error
    }

    setIsSaving(true);
    try {
      // getSchedules() also makes sure the JSON sample data is not lost
      // if this is the very first time the app saves anything.
      const all = await getSchedules();

      if (isEditMode) {
        // EDIT: replace the matching schedule, keep the others.
        const updated = all.map((s) =>
          s.id === editId
            ? { ...s, subject: subject.trim(), day, startTime, endTime }
            : s
        );
        saveSchedules(updated);
      } else {
        // ADD: new id = biggest existing id + 1
        const newId = all.length > 0 ? Math.max(...all.map((s) => s.id)) + 1 : 1;
        const newSchedule: Schedule = {
          id: newId,
          subject: subject.trim(),
          day,
          startTime,
          endTime,
        };
        saveSchedules([...all, newSchedule]);
      }

      router.push("/schedules"); // go back to the list
    } catch (error) {
      console.error("Could not save schedule:", error);
      setLoadError("Sorry, we could not save your schedule. Please try again.");
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.messageBox}>Loading schedule...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className={styles.page}>
        <div className={styles.messageBox}>
          <h1 className={styles.title}>Schedule not found</h1>
          <p>This schedule may have been deleted.</p>
          <Link href="/schedules" className={styles.cancelButton}>
            Back to Schedules
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>{isEditMode ? "Edit Schedule" : "Add Schedule"}</h1>
        <p className={styles.subtitle}>
          {isEditMode
            ? "Update the class details, then save your changes."
            : "Enter the class details, then save."}
        </p>

        {loadError && <div className={styles.errorBanner}>{loadError}</div>}

        {/* noValidate: we show our own error messages instead of the browser's */}
        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="subject" className={styles.label}>Subject Name</label>
            <input
              id="subject"
              type="text"
              placeholder="e.g. Web Development"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={styles.input}
            />
            {errors.subject && <p className={styles.fieldError}>{errors.subject}</p>}
          </div>

          <div className={styles.field}>
            <label htmlFor="day" className={styles.label}>Day of the Week</label>
            <select
              id="day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className={styles.input}
            >
              <option value="">Select a day</option>
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {errors.day && <p className={styles.fieldError}>{errors.day}</p>}
          </div>

          <div className={styles.timeRow}>
            <div className={styles.field}>
              <label htmlFor="startTime" className={styles.label}>Start Time</label>
              <input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={styles.input}
              />
              {errors.startTime && <p className={styles.fieldError}>{errors.startTime}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="endTime" className={styles.label}>End Time</label>
              <input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={styles.input}
              />
              {errors.endTime && <p className={styles.fieldError}>{errors.endTime}</p>}
            </div>
          </div>

          <div className={styles.actions}>
            <Link href="/schedules" className={styles.cancelButton}>
              Cancel
            </Link>
            <button type="submit" className={styles.saveButton} disabled={isSaving}>
              {isSaving ? "Saving..." : isEditMode ? "Save Changes" : "Save Schedule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// useSearchParams() must be wrapped in <Suspense> in Next.js,
// otherwise "next build" shows an error.
export default function ScheduleForm() {
  return (
    <Suspense fallback={<div className={styles.page}>Loading...</div>}>
      <ScheduleFormContent />
    </Suspense>
  );
}
