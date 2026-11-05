import ChangePasswordForm from "@/shared/components/ChangePasswordForm";
import { changePassword } from "@/shared/services/accountService";
import { getSystemSettings } from "@/shared/services/systemSettingsService";
import ThemeColorForm from "./components/ThemeColorForm";
import styles from "./page.module.css";

export const metadata = {
  title: "Settings — SKolar Admin",
};

// Reads the logged-in Chairman's session (via the admin layout) and the
// live theme settings, so this route can't be served from a static shell.
export const instant = false;

export default async function AdminSettingsPage() {
  const { themeColors } = await getSystemSettings();

  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Settings</h1>
      <p className={styles.subtext}>Manage your account and the system&apos;s look and feel.</p>

      <div className={styles.sections}>
        <ThemeColorForm currentColor={themeColors.light.primary} />
        <ChangePasswordForm action={changePassword} />
      </div>
    </div>
  );
}
