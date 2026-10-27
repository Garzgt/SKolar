import StatusBadge from "@/shared/components/StatusBadge";
import { PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./PeriodStatusBanner.module.css";

export default function PeriodStatusBanner({ banner }) {
  return (
    <div className={styles.banner}>
      <StatusBadge tone={PERIOD_STATUS_TONE[banner.status]}>
        {PERIOD_STATUS_LABEL[banner.status]}
      </StatusBadge>
      <p className={styles.text}>{banner.text}</p>
    </div>
  );
}
