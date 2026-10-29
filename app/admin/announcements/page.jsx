import AnnouncementForm from "./components/AnnouncementForm";
import AnnouncementTable from "./components/AnnouncementTable";
import { getAnnouncementsList, getAnnouncementDetail } from "./services/announcementService";
import styles from "./page.module.css";

export const metadata = {
  title: "Announcements — SKolar Admin",
};

// Reads the logged-in admin's session and live announcement data, so this
// route can't be served from a static shell.
export const instant = false;

export default async function AdminAnnouncementsPage({ searchParams }) {
  const { edit } = await searchParams;

  const [announcements, editing] = await Promise.all([
    getAnnouncementsList(),
    edit ? getAnnouncementDetail(edit) : Promise.resolve(null),
  ]);

  // Keyed on the edited row's own mutable fields (not just its id) so that
  // toggling Publish/Unpublish on this same announcement from the table below
  // forces the form to remount with the fresh value, instead of holding onto
  // whatever was in its state from when it first mounted.
  const formKey = editing ? `edit-${editing.id}-${editing.published}-${editing.published_at ?? "none"}` : "new";

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>Announcements</h1>
          <p className={styles.subtext}>Post updates for the landing page and scholar dashboard.</p>
        </div>
      </div>

      <AnnouncementForm key={formKey} announcement={editing} />
      <AnnouncementTable announcements={announcements} />
    </div>
  );
}
