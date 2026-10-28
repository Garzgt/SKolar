import styles from "./AdminWelcomeHeader.module.css";

export default function AdminWelcomeHeader({ name, period }) {
  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Welcome back{name ? `, ${name}` : ""}!</h1>
      <p className={styles.subtext}>
        {period
          ? `Here's an overview of ${period.semester} ${period.school_year}.`
          : "No scholarship period has been created yet."}
      </p>
    </div>
  );
}
