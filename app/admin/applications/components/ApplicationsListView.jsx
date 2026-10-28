import Link from "next/link";
import StatusBadge from "@/shared/components/StatusBadge";
import { APPLICATION_STATUS_TONE, APPLICATION_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./ApplicationsListView.module.css";

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending_review", label: "Pending Review" },
  { value: "needs_reupload", label: "Needs Re-upload" },
  { value: "for_interview", label: "For Interview" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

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

export default function ApplicationsListView({ applications, activeStatus }) {
  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Applications</h1>
      <p className={styles.subtext}>Review, verify, and decide on submitted applications.</p>

      <div className={styles.filters}>
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/applications?status=${f.value}` : "/admin/applications"}
            className={`${styles.filterChip} ${activeStatus === f.value ? styles.filterChipActive : ""}`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {applications.length === 0 ? (
        <div className={styles.emptyCard}>
          <p className={styles.emptyText}>No applications match this filter.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {applications.map((app, index) => (
            <Link
              key={app.id}
              href={`/admin/applications/${app.id}`}
              className={styles.row}
              style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
            >
              <div className={styles.rowMain}>
                <p className={styles.name}>{applicantName(app.profiles)}</p>
                <p className={styles.meta}>
                  {app.school} • {app.course} • {app.year_level}
                </p>
              </div>
              <div className={styles.rowSide}>
                <StatusBadge tone={APPLICATION_STATUS_TONE[app.status]}>
                  {APPLICATION_STATUS_LABEL[app.status]}
                </StatusBadge>
                <span className={styles.date}>{formatDate(app.submitted_at)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
