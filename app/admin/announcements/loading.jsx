import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function AnnouncementsLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <Skeleton width="12rem" height="1.6rem" radius="6px" />
          <Skeleton width="22rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
      </div>

      <div className={styles.formCard}>
        <Skeleton width="11rem" height="1.1rem" radius="4px" />
        <Skeleton width="100%" height="2.6rem" radius="8px" />
        <Skeleton width="100%" height="7rem" radius="8px" />
      </div>

      <div className={styles.list}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <div>
              <Skeleton width="10rem" height="0.95rem" radius="4px" />
              <Skeleton width="24rem" height="0.8rem" radius="4px" style={{ marginTop: "0.5rem" }} />
            </div>
            <Skeleton width="5rem" height="1.4rem" radius="999px" />
          </div>
        ))}
      </div>
    </div>
  );
}
