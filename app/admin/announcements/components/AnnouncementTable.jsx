import AnnouncementRow from "./AnnouncementRow";
import { MegaphoneIcon } from "@/shared/components/Icons";
import styles from "./AnnouncementTable.module.css";

export default function AnnouncementTable({ announcements }) {
  return (
    <section>
      <h2 className={styles.heading}>All Announcements</h2>

      {announcements.length === 0 ? (
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <MegaphoneIcon />
          </div>
          <div>
            <h3 className={styles.emptyHeading}>No Announcements Yet</h3>
            <p className={styles.emptyText}>
              Post your first announcement above to let scholars and visitors know what&apos;s new.
            </p>
          </div>
        </div>
      ) : (
        <div className={styles.list}>
          {announcements.map((announcement, index) => (
            <AnnouncementRow key={announcement.id} announcement={announcement} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
