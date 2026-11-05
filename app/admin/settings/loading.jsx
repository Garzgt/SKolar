import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function SettingsLoading() {
  return (
    <div className={styles.wrap}>
      <Skeleton width="8rem" height="1.6rem" radius="6px" />
      <Skeleton
        width="22rem"
        height="0.9rem"
        radius="4px"
        style={{ marginTop: "0.6rem", marginBottom: "1.75rem" }}
      />

      <div className={styles.sections}>
        <div className={styles.card}>
          <Skeleton width="11rem" height="1.1rem" radius="4px" />
          <Skeleton width="100%" height="0.8rem" radius="4px" />
          <Skeleton width="80%" height="0.8rem" radius="4px" />
          <div className={styles.pickerRow}>
            <Skeleton width="3rem" height="2.6rem" radius="8px" />
            <Skeleton width="10rem" height="2.6rem" radius="8px" />
          </div>
          <Skeleton width="100%" height="5rem" radius="8px" />
          <div className={styles.actionsRow}>
            <Skeleton width="7rem" height="2.4rem" radius="8px" />
            <Skeleton width="6rem" height="2.4rem" radius="8px" />
          </div>
        </div>

        <div className={styles.card}>
          <Skeleton width="10rem" height="1.1rem" radius="4px" />
          <Skeleton width="100%" height="2.6rem" radius="8px" />
          <Skeleton width="100%" height="2.6rem" radius="8px" />
          <Skeleton width="100%" height="2.6rem" radius="8px" />
        </div>
      </div>
    </div>
  );
}
