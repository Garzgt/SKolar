import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function DisbursementPeriodLoading() {
  return (
    <div className={styles.wrap}>
      <Skeleton width="6rem" height="0.85rem" radius="4px" />
      <div className={styles.titleRow}>
        <div>
          <Skeleton width="14rem" height="1.6rem" radius="6px" style={{ marginTop: "1rem" }} />
          <Skeleton width="20rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
        <Skeleton width="4.5rem" height="1.4rem" radius="999px" />
      </div>

      <div className={styles.statsGrid}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.statCard}>
            <Skeleton width="2.5rem" height="2.5rem" radius="8px" />
            <Skeleton width="5rem" height="0.75rem" radius="4px" style={{ marginTop: "0.9rem" }} />
            <Skeleton width="4rem" height="1.4rem" radius="4px" style={{ marginTop: "0.4rem" }} />
          </div>
        ))}
      </div>

      <div className={styles.list}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <Skeleton width="2.5rem" height="2.5rem" radius="999px" />
            <div style={{ flex: 1 }}>
              <Skeleton width="10rem" height="0.95rem" radius="4px" />
              <Skeleton width="18rem" height="0.8rem" radius="4px" style={{ marginTop: "0.5rem" }} />
            </div>
            <Skeleton width="6rem" height="1.4rem" radius="999px" />
          </div>
        ))}
      </div>
    </div>
  );
}
