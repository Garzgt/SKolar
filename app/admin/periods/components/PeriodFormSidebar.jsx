import StatusBadge from "@/shared/components/StatusBadge";
import { CalendarIcon, GraduationCapIcon, UsersIcon } from "@/shared/components/Icons";
import { PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./PeriodFormSidebar.module.css";

function formatDate(isoDate) {
  if (!isoDate) return "—";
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
  }).format(amount ?? 0);
}

export default function PeriodFormSidebar({ period }) {
  const isEdit = Boolean(period);
  const slotsFilledPercent =
    isEdit && period.slots > 0 ? Math.round((period.approvedCount / period.slots) * 100) : null;

  return (
    <aside className={styles.sidebar}>
      {isEdit && (
        <div className={styles.card}>
          <StatusBadge tone={PERIOD_STATUS_TONE[period.status]}>
            {PERIOD_STATUS_LABEL[period.status]}
          </StatusBadge>
          <h2 className={styles.periodTitle}>
            {period.semester} {period.school_year}
          </h2>

          <dl className={styles.statList}>
            <div className={styles.statRow}>
              <dt className={styles.statLabel}>
                <CalendarIcon className={styles.statIcon} />
                Closes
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
            <div className={styles.statRow}>
              <dt className={styles.statLabel}>
                <UsersIcon className={styles.statIcon} />
                Slots filled
              </dt>
              <dd className={styles.statValue}>
                {period.approvedCount} / {period.slots}
              </dd>
            </div>
          </dl>

          {slotsFilledPercent != null && (
            <div className={styles.slotsBar}>
              <div className={styles.slotsFill} style={{ width: `${slotsFilledPercent}%` }} />
            </div>
          )}

          <p className={styles.appCount}>
            {period.totalApplications} total application{period.totalApplications === 1 ? "" : "s"} received
          </p>
        </div>
      )}

      <div className={styles.tipsCard}>
        <h3 className={styles.tipsHeading}>Good to know</h3>
        <ul className={styles.tipsList}>
          <li>Slots controls when the public landing page shows &ldquo;Slots full.&rdquo;</li>
          <li>Stipend Amount is what&apos;s pre-filled every time you disburse to an approved scholar.</li>
          <li>Dates, slots, and amounts can all be edited later if plans change.</li>
          {!isEdit && <li>Only one period can be open at a time — closing dates shouldn&apos;t overlap.</li>}
        </ul>
      </div>
    </aside>
  );
}
