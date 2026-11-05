import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function AuditLogLoading() {
  return (
    <div className={styles.wrap}>
      <Skeleton width="10rem" height="1.6rem" radius="6px" />
      <Skeleton width="24rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem", marginBottom: "1.25rem" }} />

      <div className={styles.statsGrid}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.statCard}>
            <Skeleton width="2.2rem" height="2.2rem" radius="8px" />
            <Skeleton width="4rem" height="0.7rem" radius="4px" style={{ marginTop: "0.8rem" }} />
            <Skeleton width="3rem" height="1.3rem" radius="4px" style={{ marginTop: "0.3rem" }} />
          </div>
        ))}
      </div>

      <div className={styles.filters}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} width="5rem" height="2rem" radius="999px" />
        ))}
      </div>

      <div className={styles.list}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <div style={{ flex: 1 }}>
              <Skeleton width="16rem" height="0.9rem" radius="4px" />
              <Skeleton width="10rem" height="0.75rem" radius="4px" style={{ marginTop: "0.4rem" }} />
            </div>
            <Skeleton width="7rem" height="0.8rem" radius="4px" />
          </div>
        ))}
      </div>
    </div>
  );
}
