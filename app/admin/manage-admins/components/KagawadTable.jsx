import KagawadRow from "./KagawadRow";
import { UsersIcon } from "@/shared/components/Icons";
import styles from "./KagawadTable.module.css";

export default function KagawadTable({ kagawads }) {
  return (
    <section>
      <h2 className={styles.heading}>SK Kagawad Accounts</h2>

      {kagawads.length === 0 ? (
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <UsersIcon />
          </div>
          <div>
            <h3 className={styles.emptyHeading}>No Kagawad Accounts Yet</h3>
            <p className={styles.emptyText}>Add one above to let them start reviewing applications.</p>
          </div>
        </div>
      ) : (
        <div className={styles.list}>
          {kagawads.map((kagawad, index) => (
            <KagawadRow key={kagawad.id} kagawad={kagawad} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
