import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function ApplicationsLoading() {
  return (
    <div className={styles.wrap}>
      <Skeleton width="10rem" height="1.6rem" radius="6px" />
      <Skeleton width="22rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />

      <div className={styles.filters}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} width="6rem" height="2rem" radius="999px" />
        ))}
      </div>

      <div className={styles.list}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <div>
              <Skeleton width="10rem" height="0.95rem" radius="4px" />
              <Skeleton width="16rem" height="0.8rem" radius="4px" style={{ marginTop: "0.45rem" }} />
            </div>
            <Skeleton width="6rem" height="1.4rem" radius="999px" />
          </div>
        ))}
      </div>
    </div>
  );
}
