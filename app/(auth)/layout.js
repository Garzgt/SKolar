import Link from "next/link";
import Logo from "@/shared/components/Logo";
import ThemeToggle from "@/shared/components/ThemeToggle";
import styles from "./layout.module.css";

export default function AuthLayout({ children }) {
  return (
    <div className={styles.page}>
      <ThemeToggle className={styles.themeToggle} />
      <Link href="/" className={styles.brand}>
        <Logo size="lg" />
      </Link>
      <div className={styles.card}>{children}</div>
    </div>
  );
}
