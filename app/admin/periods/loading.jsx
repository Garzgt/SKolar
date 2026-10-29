import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function PeriodsLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <Skeleton width="13rem" height="1.6rem" radius="6px" />
          <Skeleton width="20rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
        <Skeleton width="8.5rem" height="2.6rem" radius="8px" />
      </div>

      <div className={styles.list}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <div>
              <Skeleton width="12rem" height="0.95rem" radius="4px" />
              <Skeleton width="20rem" height="0.8rem" radius="4px" style={{ marginTop: "0.5rem" }} />
            </div>
            <Skeleton width="5.5rem" height="1.4rem" radius="999px" />
          </div>
        ))}
      </div>
    </div>
  );
}
