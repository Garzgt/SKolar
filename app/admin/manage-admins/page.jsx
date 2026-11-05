import InviteKagawadForm from "./components/InviteKagawadForm";
import KagawadTable from "./components/KagawadTable";
import { getKagawadList } from "@/shared/services/kagawadAccountService";
import styles from "./page.module.css";

export const metadata = {
  title: "Manage Admins — SKolar Admin",
};

// Reads the logged-in Chairman's session and the live Kagawad list, so this
// route can't be served from a static shell.
export const instant = false;

export default async function ManageAdminsPage() {
  const kagawads = await getKagawadList();

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>Manage Admins</h1>
          <p className={styles.subtext}>
            Add SK Kagawad accounts so they can review and approve scholarship applications.
          </p>
        </div>
      </div>

      <InviteKagawadForm />
      <KagawadTable kagawads={kagawads} />
    </div>
  );
}
