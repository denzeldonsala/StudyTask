import Link from "next/link";
import { Schedule } from "@/types/schedule";
import { formatTime } from "@/utils/scheduleTime";
import styles from "./ScheduleList.module.css";

// PROPS: the data and functions the parent (ScheduleList) gives to this component.
interface ScheduleCardProps {
  schedule: Schedule;
  onDelete: (schedule: Schedule) => void;
}

// Shows ONE schedule row. It has no state of its own: it only displays props.
export default function ScheduleCard({ schedule, onDelete }: ScheduleCardProps) {
  return (
    <li className={styles.row}>
      <div className={styles.subject}>{schedule.subject}</div>
      <div className={styles.day}>{schedule.day}</div>
      <div className={styles.time}>
        {formatTime(schedule.startTime)} – {formatTime(schedule.endTime)}
      </div>
      <div className={styles.actions}>
        <Link href={`/schedules/form?id=${schedule.id}`} className={styles.editButton}>
          Edit
        </Link>
        <button
          type="button"
          className={styles.deleteButton}
          onClick={() => onDelete(schedule)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
