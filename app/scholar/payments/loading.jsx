import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function PaymentsLoading() {
  return (
    <div className={styles.wrap}>
      <Skeleton width="9rem" height="1.6rem" radius="6px" />
      <Skeleton width="18rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />

      <div className={styles.list}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <Skeleton width="2.5rem" height="2.5rem" radius="999px" />
            <div style={{ flex: 1 }}>
              <Skeleton width="10rem" height="0.95rem" radius="4px" />
              <Skeleton width="8rem" height="0.8rem" radius="4px" style={{ marginTop: "0.5rem" }} />
            </div>
            <Skeleton width="5.5rem" height="1.4rem" radius="999px" />
          </div>
        ))}
      </div>
    </div>
  );
}
