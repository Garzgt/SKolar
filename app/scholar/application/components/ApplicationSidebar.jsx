import { CalendarIcon, GraduationCapIcon, UsersIcon } from "@/shared/components/Icons";
import styles from "./ApplicationSidebar.module.css";

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ApplicationSidebar({ period, slotsLeft }) {
  const slotsPercent =
    slotsLeft != null && period.slots > 0 ? Math.round((slotsLeft / period.slots) * 100) : null;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.card}>
        <span className={styles.badge}>Open</span>
        <h2 className={styles.periodTitle}>
          {period.semester} {period.school_year}
        </h2>

        <dl className={styles.statList}>
          <div className={styles.statRow}>
            <dt className={styles.statLabel}>
              <CalendarIcon className={styles.statIcon} />
              Deadline
            </dt>
            <dd className={styles.statValue}>{formatDate(period.close_date)}</dd>
          </div>
          <div className={styles.statRow}>
            <dt className={styles.statLabel}>
              <GraduationCapIcon className={styles.statIcon} />
              Stipend
            </dt>
            <dd className={styles.statValue}>{formatPeso(period.stipend_amount)} / sem</dd>
          </div>
          {slotsLeft != null && (
            <div className={styles.statRow}>
              <dt className={styles.statLabel}>
                <UsersIcon className={styles.statIcon} />
                Slots left
              </dt>
              <dd className={styles.statValue}>
                {slotsLeft} / {period.slots}
              </dd>
            </div>
          )}
        </dl>

        {slotsPercent != null && (
          <div className={styles.slotsBar}>
            <div className={styles.slotsFill} style={{ width: `${slotsPercent}%` }} />
          </div>
        )}
      </div>

      <div className={styles.tipsCard}>
        <h3 className={styles.tipsHeading}>Good to know</h3>
        <ul className={styles.tipsList}>
          <li>Make sure your details match your school and barangay records.</li>
          <li>
            You&apos;ll upload your ID, COE, and other requirements afterward, on the Documents
            page.
          </li>
          <li>Application details are locked once submitted — double-check before you submit.</li>
        </ul>
      </div>
    </aside>
  );
}
