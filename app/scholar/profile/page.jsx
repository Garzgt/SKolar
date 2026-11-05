import ProfileInfoForm from "./components/ProfileInfoForm";
import ChangePasswordForm from "@/shared/components/ChangePasswordForm";
import { getProfileData, changePassword } from "./services/profileService";
import styles from "./page.module.css";

export const metadata = {
  title: "Profile — SKolar",
};

// Reads the logged-in scholar's own session and profile row, so this route
// can't be served from a static shell.
export const instant = false;

export default async function ScholarProfilePage() {
  const { profile, email } = await getProfileData();

  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Profile</h1>
      <p className={styles.subtext}>Keep your contact details and account secure and up to date.</p>

      <div className={styles.sections}>
        <ProfileInfoForm profile={profile} email={email} />
        <ChangePasswordForm action={changePassword} />
      </div>
    </div>
  );
}
