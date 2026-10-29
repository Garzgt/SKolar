"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StatusBadge from "@/shared/components/StatusBadge";
import { setAnnouncementPublished, deleteAnnouncement } from "../services/announcementService";
import styles from "./AnnouncementTable.module.css";

function formatDate(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AnnouncementRow({ announcement, index }) {
  const router = useRouter();
  const [isToggling, setIsToggling] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleTogglePublish = async () => {
    setError(null);
    setIsToggling(true);
    const result = await setAnnouncementPublished(announcement.id, !announcement.published);
    setIsToggling(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  const handleDelete = async () => {
    setError(null);
    setIsDeleting(true);
    const result = await deleteAnnouncement(announcement.id);
    setIsDeleting(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className={styles.row} style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}>
      <div className={styles.rowMain}>
        <div className={styles.titleRow}>
          <StatusBadge tone={announcement.published ? "success" : "neutral"}>
            {announcement.published ? "Published" : "Draft"}
          </StatusBadge>
          <span className={styles.date}>
            {announcement.published
              ? formatDate(announcement.published_at)
              : `Created ${formatDate(announcement.created_at)}`}
          </span>
        </div>
        <p className={styles.title}>{announcement.title}</p>
        <p className={styles.body}>{announcement.body}</p>
        {error && <p className={styles.error}>{error}</p>}
      </div>

      <div className={styles.actions}>
        {isConfirmingDelete ? (
          <>
            <span className={styles.confirmText}>Delete this announcement?</span>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button type="button" className={styles.deleteConfirmButton} onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting…" : "Confirm Delete"}
            </button>
          </>
        ) : (
          <>
            <Link href={`/admin/announcements?edit=${announcement.id}`} className={styles.editButton}>
              Edit
            </Link>
            <button
              type="button"
              className={announcement.published ? styles.toggleButtonWarning : styles.toggleButton}
              onClick={handleTogglePublish}
              disabled={isToggling}
            >
              {isToggling ? "Saving…" : announcement.published ? "Unpublish" : "Publish"}
            </button>
            <button type="button" className={styles.deleteButton} onClick={() => setIsConfirmingDelete(true)}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
