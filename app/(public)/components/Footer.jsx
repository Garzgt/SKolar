import Logo from "@/shared/components/Logo";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <Logo onDark size="md" />

        {/* TODO: replace with the SK office's real address, contact number, email, and Facebook page link */}
        <div className={styles.details}>
          <p>SK Office, Barangay Hall, Sta. Lucia, Masantol, Pampanga</p>
          <p>Contact number: [add number] &middot; Email: [add email]</p>
          <p>Facebook: [add SK Sta. Lucia Facebook page link]</p>
        </div>

        <p className={styles.copy}>
          &copy; {new Date().getFullYear()} SK Sta. Lucia, Masantol, Pampanga. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
