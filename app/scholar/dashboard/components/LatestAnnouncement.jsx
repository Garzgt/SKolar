import styles from "./LatestAnnouncement.module.css";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function LatestAnnouncement({ announcement }) {
  return (
    <div className={styles.card}>
      <p className={styles.heading}>Latest Announcement</p>
      {announcement ? (
        <>
          <p className={styles.date}>{formatDate(announcement.published_at)}</p>
          <h3 className={styles.title}>{announcement.title}</h3>
          <p className={styles.body}>{announcement.body}</p>
        </>
      ) : (
        <p className={styles.empty}>No announcements yet. Check back soon.</p>
      )}
    </div>
  );
}
