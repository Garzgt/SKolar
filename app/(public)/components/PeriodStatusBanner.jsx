import StatusBadge from "@/shared/components/StatusBadge";
import { PERIOD_STATUS, PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./PeriodStatusBanner.module.css";

export default function PeriodStatusBanner({ banner }) {
  const showProgress = banner.status === PERIOD_STATUS.OPEN && banner.slotsTotal > 0;
  const filledPercent = showProgress
    ? Math.min(((banner.slotsTotal - banner.slotsLeft) / banner.slotsTotal) * 100, 100)
    : 0;

  return (
    <div className={styles.banner}>
      <div className={styles.row}>
        <StatusBadge tone={PERIOD_STATUS_TONE[banner.status]}>
          {PERIOD_STATUS_LABEL[banner.status]}
        </StatusBadge>
        <p className={styles.text}>{banner.text}</p>
      </div>

      {showProgress && (
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Scholarship slots filled"
          aria-valuenow={Math.round(filledPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className={styles.progressFill} style={{ width: `${filledPercent}%` }} />
        </div>
      )}
    </div>
  );
}
