import Link from "next/link";
import {
  ClipboardCheckIcon,
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
} from "@/shared/components/Icons";
import styles from "./AdminStatCards.module.css";

const CARDS = [
  {
    key: "pending_review",
    label: "Pending Review",
    Icon: ClipboardCheckIcon,
    tone: "warning",
  },
  {
    key: "needs_reupload",
    label: "Needs Re-upload",
    Icon: AlertCircleIcon,
    tone: "danger",
  },
  {
    key: "for_interview",
    label: "For Interview",
    Icon: CalendarIcon,
    tone: "warning",
  },
  {
    key: "approved",
    label: "Approved",
    Icon: CheckCircleIcon,
    tone: "success",
  },
];

export default function AdminStatCards({ statusCounts }) {
  return (
    <div className={styles.grid}>
      {CARDS.map(({ key, label, Icon, tone }) => (
        <Link
          key={key}
          href={`/admin/applications?status=${key}`}
          className={`${styles.card} ${styles[tone]}`}
        >
          <div className={styles.iconWrap}>
            <Icon className={styles.icon} />
          </div>
          <p className={styles.label}>{label}</p>
          <p className={styles.value}>{statusCounts[key] ?? 0}</p>
        </Link>
      ))}
    </div>
  );
}
