import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function DocumentsLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <Skeleton width="9rem" height="1.6rem" radius="6px" />
          <Skeleton width="22rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
        <Skeleton width="10rem" height="1.5rem" radius="4px" />
      </div>

      <div className={styles.grid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={styles.card}>
            <Skeleton width="2.5rem" height="2.5rem" radius="999px" />
            <div className={styles.body}>
              <Skeleton width="55%" height="0.95rem" radius="4px" />
              <Skeleton width="85%" height="0.75rem" radius="4px" style={{ marginTop: "0.5rem" }} />
              <Skeleton width="5.5rem" height="1.8rem" radius="8px" style={{ marginTop: "0.9rem" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
