import Link from "next/link";
import Logo from "@/shared/components/Logo";
import Button from "@/shared/components/Button";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <Link href="/">
        <Logo size="lg" />
      </Link>
      <div className={styles.card}>
        <p className={styles.code}>404</p>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.subtext}>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Button href="/" variant="primary">
          Back to home
        </Button>
      </div>
    </div>
  );
}
