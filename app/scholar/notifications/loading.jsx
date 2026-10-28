import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function NotificationsLoading() {
  return (
    <div className={styles.wrap}>
      <Skeleton width="10rem" height="1.6rem" radius="6px" />
      <Skeleton width="18rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem", marginBottom: "1.75rem" }} />

      <div className={styles.list}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.item}>
            <Skeleton width="2.5rem" height="2.5rem" radius="999px" />
            <div style={{ flex: 1 }}>
              <Skeleton width="40%" height="0.9rem" radius="4px" />
              <Skeleton width="75%" height="0.8rem" radius="4px" style={{ marginTop: "0.5rem" }} />
              <Skeleton width="30%" height="0.7rem" radius="4px" style={{ marginTop: "0.5rem" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
