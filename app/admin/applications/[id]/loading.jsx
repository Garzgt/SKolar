import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function ApplicationDetailLoading() {
  return (
    <div className={styles.layout}>
      <div className={styles.mainColumn}>
        <Skeleton width="10rem" height="0.85rem" radius="4px" />

        <div className={styles.infoCard}>
          <Skeleton width="14rem" height="1.3rem" radius="6px" />
          <Skeleton width="10rem" height="0.85rem" radius="4px" style={{ marginTop: "0.5rem" }} />
          <div className={styles.infoGrid}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Skeleton width="4rem" height="0.7rem" radius="4px" />
                {Array.from({ length: 3 }).map((_, j) => (
                  <Skeleton
                    key={j}
                    width="100%"
                    height="0.85rem"
                    radius="4px"
                    style={{ marginTop: "0.75rem" }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className={styles.docsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.docCard}>
              <Skeleton width="2.5rem" height="2.5rem" radius="999px" />
              <div style={{ flex: 1 }}>
                <Skeleton width="55%" height="0.9rem" radius="4px" />
                <Skeleton width="5rem" height="1.6rem" radius="8px" style={{ marginTop: "0.75rem" }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.sideCard} />
    </div>
  );
}
