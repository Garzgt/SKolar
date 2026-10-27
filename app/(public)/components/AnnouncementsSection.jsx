import styles from "./AnnouncementsSection.module.css";

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AnnouncementsSection({ announcements }) {
  return (
    <section id="announcements" className={styles.section}>
      <div className={styles.inner}>
        <h2 className={styles.heading}>Announcements</h2>

        {announcements.length === 0 ? (
          <p className={styles.empty}>No announcements yet. Check back soon.</p>
        ) : (
          <ul className={styles.list}>
            {announcements.map((item) => (
              <li key={item.id} className={styles.card}>
                <p className={styles.date}>{formatDate(item.published_at)}</p>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.body}>{item.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
