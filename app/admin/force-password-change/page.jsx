import ForcePasswordChangeCard from "./components/ForcePasswordChangeCard";
import styles from "./page.module.css";

export const metadata = {
  title: "Set Your Password — SKolar Admin",
};

// Nested under the admin layout, which reads the logged-in user's session
// on every request - this route can't be served from a static shell either.
export const instant = false;

export default function ForcePasswordChangePage() {
  return (
    <div className={styles.wrap}>
      <div className={styles.intro}>
        <h1 className={styles.heading}>Welcome to SKolar</h1>
        <p className={styles.subtext}>
          For your security, set a real password before continuing. Enter the temporary password from
          your invite email as the &quot;current password&quot;, then choose a new one.
        </p>
      </div>
      <ForcePasswordChangeCard />
    </div>
  );
}
