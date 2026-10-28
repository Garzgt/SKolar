import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function ApplicationLoading() {
  return (
    <div className={styles.layout}>
      <div className={styles.formColumn}>
        <Skeleton width="11rem" height="1.6rem" radius="6px" />
        <Skeleton width="14rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />

        <div className={styles.stepper}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} width="2.25rem" height="2.25rem" radius="999px" />
          ))}
        </div>

        <div className={styles.card}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={styles.field}>
              <Skeleton width="30%" height="0.8rem" radius="4px" />
              <Skeleton width="100%" height="2.6rem" radius="8px" style={{ marginTop: "0.5rem" }} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.sidebar}>
        <div className={styles.sideCard}>
          <Skeleton width="4rem" height="1.2rem" radius="999px" />
          <Skeleton width="80%" height="1.1rem" radius="4px" style={{ marginTop: "0.9rem" }} />
          <Skeleton width="100%" height="0.85rem" radius="4px" style={{ marginTop: "1.1rem" }} />
          <Skeleton width="100%" height="0.85rem" radius="4px" style={{ marginTop: "0.6rem" }} />
          <Skeleton width="100%" height="0.85rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
        <div className={styles.sideCard} />
      </div>
    </div>
  );
}
