import styles from "./WelcomeHeader.module.css";

export default function WelcomeHeader({ name }) {
  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Welcome back{name ? `, ${name}` : ""}!</h1>
      <p className={styles.subtext}>Here&apos;s a quick look at your scholarship application.</p>
    </div>
  );
}
