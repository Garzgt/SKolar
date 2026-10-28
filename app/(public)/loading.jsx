import Skeleton from "@/shared/components/Skeleton";
import styles from "./loading.module.css";

export default function LandingLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.navbar}>
        <div className={styles.navInner}>
          <Skeleton width="7rem" height="1.6rem" radius="6px" />
          <div className={styles.navLinks}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} width="4rem" height="0.9rem" radius="4px" />
            ))}
            <Skeleton width="5.5rem" height="2.25rem" radius="8px" />
          </div>
        </div>
      </div>

      <div className={styles.hero}>
        <Skeleton width="min(26rem, 80%)" height="2.25rem" radius="8px" style={{ margin: "0 auto" }} />
        <Skeleton
          width="min(14rem, 60%)"
          height="1.1rem"
          radius="6px"
          style={{ margin: "0.9rem auto 0" }}
        />

        <div className={styles.banner}>
          <Skeleton width="3rem" height="3rem" radius="999px" />
          <div className={styles.bannerBody}>
            <Skeleton width="5rem" height="1.2rem" radius="999px" />
            <Skeleton width="90%" height="1rem" radius="4px" style={{ marginTop: "0.7rem" }} />
          </div>
        </div>

        <div className={styles.actions}>
          <Skeleton width="9rem" height="2.75rem" radius="10px" />
          <Skeleton width="10.5rem" height="2.75rem" radius="10px" />
        </div>
      </div>
    </div>
  );
}
