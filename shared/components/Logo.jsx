import styles from "./Logo.module.css";

export default function Logo({ onDark = false, size = "md" }) {
  return (
    <span className={`${styles.logo} ${styles[size]}`}>
      <span className={onDark ? styles.skOnDark : styles.sk}>SK</span>
      <span className={onDark ? styles.olarOnDark : styles.olar}>olar</span>
    </span>
  );
}
