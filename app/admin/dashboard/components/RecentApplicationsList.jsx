import Link from "next/link";
import StatusBadge from "@/shared/components/StatusBadge";
import { APPLICATION_STATUS_TONE, APPLICATION_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./RecentApplicationsList.module.css";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function applicantName(profile) {
  if (!profile) return "Unknown applicant";
  return [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Unknown applicant";
}

export default function RecentApplicationsList({ applications }) {
  return (
    <div className={styles.card}>
      <div className={styles.headerRow}>
        <h2 className={styles.heading}>Recent Applications</h2>
        <Link href="/admin/applications" className={styles.viewAll}>
          View all →
        </Link>
      </div>

      {applications.length === 0 ? (
        <p className={styles.empty}>No applications submitted for this period yet.</p>
      ) : (
        <ul className={styles.list}>
          {applications.map((app) => (
            <li key={app.id}>
              <Link href={`/admin/applications/${app.id}`} className={styles.row}>
                <div className={styles.rowMain}>
                  <p className={styles.name}>{applicantName(app.profiles)}</p>
                  <p className={styles.school}>{app.school}</p>
                </div>
                <div className={styles.rowMeta}>
                  <StatusBadge tone={APPLICATION_STATUS_TONE[app.status]}>
                    {APPLICATION_STATUS_LABEL[app.status]}
                  </StatusBadge>
                  <span className={styles.date}>{formatDate(app.submitted_at)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
