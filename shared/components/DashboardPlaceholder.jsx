import Logo from "./Logo";
import Button from "./Button";
import ThemeToggle from "./ThemeToggle";
import { logout } from "@/shared/services/authService";
import styles from "./DashboardPlaceholder.module.css";

export default function DashboardPlaceholder({ roleLabel, name }) {
  return (
    <div className={styles.page}>
      <ThemeToggle className={styles.themeToggle} />
      <Logo size="lg" />
      <div className={styles.card}>
        <p className={styles.badge}>{roleLabel}</p>
        <h1 className={styles.heading}>Welcome, {name}!</h1>
        <p className={styles.subtext}>
          This is a placeholder page — the full dashboard is still being built.
        </p>
        <form action={logout}>
          <Button type="submit" variant="outline" fullWidth>
            Log out
          </Button>
        </form>
      </div>
    </div>
  );
}
