import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function DashboardLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <Skeleton width="14rem" height="1.6rem" radius="6px" />
        <Skeleton width="20rem" height="0.95rem" radius="4px" style={{ marginTop: "0.6rem" }} />
      </div>

      <div className={styles.cardGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.card}>
            <Skeleton width="2.5rem" height="2.5rem" radius="10px" />
            <Skeleton width="70%" height="0.75rem" radius="4px" style={{ marginTop: "0.9rem" }} />
            <Skeleton width="55%" height="1.1rem" radius="4px" style={{ marginTop: "0.5rem" }} />
          </div>
        ))}
      </div>

      <div className={styles.announcement}>
        <Skeleton width="30%" height="0.75rem" radius="4px" />
        <Skeleton width="25%" height="0.7rem" radius="4px" style={{ marginTop: "0.9rem" }} />
        <Skeleton width="60%" height="1rem" radius="4px" style={{ marginTop: "0.4rem" }} />
        <Skeleton width="90%" height="0.85rem" radius="4px" style={{ marginTop: "0.6rem" }} />
      </div>
    </div>
  );
}
