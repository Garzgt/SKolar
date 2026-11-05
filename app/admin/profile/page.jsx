import KagawadProfileInfoForm from "./components/KagawadProfileInfoForm";
import ChangePasswordForm from "@/shared/components/ChangePasswordForm";
import { changePassword } from "@/shared/services/accountService";
import { getKagawadProfileData } from "./services/kagawadProfileService";
import styles from "./page.module.css";

export const metadata = {
  title: "Profile — SKolar Admin",
};

// Reads the logged-in admin's own session and profile row, so this route
// can't be served from a static shell.
export const instant = false;

export default async function AdminProfilePage() {
  const { profile, email } = await getKagawadProfileData();

  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Profile</h1>
      <p className={styles.subtext}>Keep your contact details and account secure and up to date.</p>

      <div className={styles.sections}>
        <KagawadProfileInfoForm profile={profile} email={email} />
        <ChangePasswordForm action={changePassword} />
      </div>
    </div>
  );
}
