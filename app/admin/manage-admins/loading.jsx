import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function ManageAdminsLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <Skeleton width="12rem" height="1.6rem" radius="6px" />
          <Skeleton width="26rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
      </div>

      <div className={styles.formCard}>
        <Skeleton width="11rem" height="1.1rem" radius="4px" />
        <Skeleton width="22rem" height="0.85rem" radius="4px" />
        <Skeleton width="24rem" height="2.5rem" radius="8px" />
      </div>

      <Skeleton width="11rem" height="1.05rem" radius="4px" style={{ marginBottom: "1rem" }} />

      <div className={styles.list}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={styles.row}>
            <div>
              <Skeleton width="10rem" height="0.95rem" radius="4px" />
              <Skeleton width="16rem" height="0.8rem" radius="4px" style={{ marginTop: "0.5rem" }} />
            </div>
            <Skeleton width="6rem" height="1.8rem" radius="8px" />
          </div>
        ))}
      </div>
    </div>
  );
}
