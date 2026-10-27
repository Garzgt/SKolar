import { CheckCircleIcon, CalendarIcon, XIcon, UsersIcon } from "@/shared/components/Icons";
import StatusBadge from "@/shared/components/StatusBadge";
import { PERIOD_STATUS, PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./PeriodStatusBanner.module.css";

const STATUS_ICON = {
  [PERIOD_STATUS.OPEN]: CheckCircleIcon,
  [PERIOD_STATUS.UPCOMING]: CalendarIcon,
  [PERIOD_STATUS.CLOSED]: XIcon,
  [PERIOD_STATUS.SLOTS_FULL]: UsersIcon,
};

export default function PeriodStatusBanner({ banner }) {
  const showProgress = banner.status === PERIOD_STATUS.OPEN && banner.slotsTotal > 0;
  const filledPercent = showProgress
    ? Math.min(((banner.slotsTotal - banner.slotsLeft) / banner.slotsTotal) * 100, 100)
    : 0;
  const tone = PERIOD_STATUS_TONE[banner.status];
  const Icon = STATUS_ICON[banner.status] ?? CalendarIcon;

  return (
    <div className={`${styles.banner} ${styles[tone]}`}>
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon className={styles.icon} />
      </div>

      <div className={styles.content}>
        <StatusBadge tone={tone}>{PERIOD_STATUS_LABEL[banner.status]}</StatusBadge>
        <p className={styles.text}>{banner.text}</p>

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
    </div>
  );
}
