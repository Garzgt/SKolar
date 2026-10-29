import Skeleton from "@/shared/components/Skeleton";
import styles from "./EditPeriodPage.module.css";
import formStyles from "../../components/PeriodForm.module.css";
import sidebarStyles from "../../components/PeriodFormSidebar.module.css";

export default function EditPeriodLoading() {
  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <Skeleton width="16rem" height="1.6rem" radius="6px" />
          <Skeleton width="12rem" height="0.9rem" radius="4px" style={{ marginTop: "0.6rem" }} />
        </div>
      </div>

      <div className={formStyles.layout}>
        <div className={formStyles.card}>
          <div className={formStyles.grid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={formStyles.field}>
                <Skeleton width="6rem" height="0.8rem" radius="4px" />
                <Skeleton width="100%" height="2.6rem" radius="8px" />
              </div>
            ))}
          </div>
        </div>

        <div className={sidebarStyles.sidebar}>
          <div className={sidebarStyles.card}>
            <Skeleton width="4.5rem" height="1.3rem" radius="999px" />
            <Skeleton width="10rem" height="1.1rem" radius="4px" style={{ marginTop: "0.9rem" }} />
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton
                key={i}
                width="100%"
                height="0.85rem"
                radius="4px"
                style={{ marginTop: i === 0 ? "1.2rem" : "0.65rem" }}
              />
            ))}
          </div>
          <Skeleton width="100%" height="10rem" radius="16px" />
        </div>
      </div>
    </div>
  );
}
