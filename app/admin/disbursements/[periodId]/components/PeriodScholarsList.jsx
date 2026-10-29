import { UsersIcon } from "@/shared/components/Icons";
import DisbursementRow from "./DisbursementRow";
import styles from "./PeriodScholarsList.module.css";

export default function PeriodScholarsList({ applications, stipendAmount }) {
  if (applications.length === 0) {
    return (
      <div className={styles.emptyCard}>
        <div className={styles.emptyIcon} aria-hidden="true">
          <UsersIcon />
        </div>
        <div>
          <h2 className={styles.emptyHeading}>No Approved Scholars Yet</h2>
          <p className={styles.emptyText}>
            Once you approve applications for this period, they&apos;ll show up here ready to be paid.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {applications.map((app, index) => (
        <DisbursementRow key={app.id} application={app} index={index} stipendAmount={stipendAmount} />
      ))}
    </div>
  );
}
