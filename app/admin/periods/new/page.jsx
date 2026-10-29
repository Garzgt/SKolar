import PeriodForm from "../components/PeriodForm";
import styles from "../components/PeriodsListView.module.css";

export const metadata = {
  title: "New Scholarship Period — SKolar Admin",
};

// Sits under a layout that reads the logged-in admin's session, so this
// route can't be served from a static shell.
export const instant = false;

export default function NewPeriodPage() {
  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>New Scholarship Period</h1>
          <p className={styles.subtext}>Set the dates, slots, and budget for this period.</p>
        </div>
      </div>
      <PeriodForm />
    </div>
  );
}
