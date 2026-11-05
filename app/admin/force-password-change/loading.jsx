import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function ForcePasswordChangeLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.intro}>
        <Skeleton width="14rem" height="1.5rem" radius="6px" style={{ margin: "0 auto" }} />
        <Skeleton width="100%" height="0.85rem" radius="4px" style={{ marginTop: "0.75rem" }} />
        <Skeleton width="80%" height="0.85rem" radius="4px" style={{ margin: "0.4rem auto 0" }} />
      </div>

      <div className={styles.card}>
        <Skeleton width="9rem" height="1.1rem" radius="4px" />
        <Skeleton width="100%" height="2.6rem" radius="8px" />
        <Skeleton width="100%" height="2.6rem" radius="8px" />
        <Skeleton width="100%" height="2.6rem" radius="8px" />
        <Skeleton width="100%" height="2.6rem" radius="8px" style={{ marginTop: "0.5rem" }} />
      </div>
    </div>
  );
}
