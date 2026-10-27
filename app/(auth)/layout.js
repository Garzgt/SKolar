import Link from "next/link";
import Logo from "@/shared/components/Logo";
import styles from "./layout.module.css";

export default function AuthLayout({ children }) {
  return (
    <div className={styles.page}>
      <Link href="/" className={styles.brand}>
        <Logo size="lg" />
      </Link>
      <div className={styles.card}>{children}</div>
    </div>
  );
}
