"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellIcon, CheckCircleIcon, AlertCircleIcon, CalendarIcon } from "@/shared/components/Icons";
import { useNotificationsRealtime } from "@/shared/hooks/useNotificationsRealtime";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotifications,
} from "../services/notificationsService";
import styles from "./NotificationsView.module.css";

function getNotificationVisual(title) {
  if (title.includes("Approved") || title.includes("Verified")) {
    return { tone: "success", Icon: CheckCircleIcon };
  }
  if (title.includes("Rejected") || title.includes("Needs") || title.includes("Needed")) {
    return { tone: "danger", Icon: AlertCircleIcon };
  }
  if (title.includes("Interview")) {
    return { tone: "warning", Icon: CalendarIcon };
  }
  return { tone: "neutral", Icon: BellIcon };
}

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationsView({ notifications: initialNotifications, userId }) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Next.js's client-side Router Cache can serve a stale copy of this page
  // (e.g. "No notifications yet") when navigating back to it after a
  // notification was created while the user was elsewhere — the realtime
  // subscription below only catches events that fire while this component
  // is mounted, not ones that already happened. A direct fetch on mount
  // guarantees the list is correct regardless of what the cached render
  // showed first.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { notifications: fresh } = await getNotifications();
      if (!cancelled) setNotifications(fresh);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useNotificationsRealtime(userId, {
    onInsert: (row) => {
      setNotifications((prev) => (prev.some((n) => n.id === row.id) ? prev : [row, ...prev]));
    },
    onUpdate: (row) => {
      setNotifications((prev) => prev.map((n) => (n.id === row.id ? { ...n, ...row } : n)));
    },
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const allSelected = notifications.length > 0 && selectedIds.size === notifications.length;

  const handleMarkRead = async (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    await markNotificationRead(id);
    router.refresh();
  };

  const handleMarkAllRead = async () => {
    setIsMarkingAll(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await markAllNotificationsRead();
    setIsMarkingAll(false);
    router.refresh();
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds(new Set());
    setIsConfirmingDelete(false);
    setDeleteError(null);
  };

  const toggleSelected = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.size === notifications.length ? new Set() : new Set(notifications.map((n) => n.id))
    );
  };

  const handleRowClick = (n) => {
    if (selectMode) {
      toggleSelected(n.id);
      return;
    }
    if (!n.is_read) handleMarkRead(n.id);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    const ids = Array.from(selectedIds);
    const result = await deleteNotifications(ids);
    setIsDeleting(false);

    if (result?.error) {
      setDeleteError(result.error);
      return;
    }

    setNotifications((prev) => prev.filter((n) => !selectedIds.has(n.id)));
    exitSelectMode();
    router.refresh();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>Notifications</h1>
          <p className={styles.subtext}>Updates on your application and documents.</p>
        </div>
        {notifications.length > 0 && !selectMode && (
          <div className={styles.headerActions}>
            {unreadCount > 0 && (
              <button
                type="button"
                className={styles.markAllButton}
                onClick={handleMarkAllRead}
                disabled={isMarkingAll}
              >
                {isMarkingAll ? "Marking…" : "Mark all as read"}
              </button>
            )}
            <button type="button" className={styles.selectButton} onClick={() => setSelectMode(true)}>
              Select
            </button>
          </div>
        )}
      </div>

      {selectMode && (
        <div className={styles.toolbar}>
          <label className={styles.selectAllRow}>
            <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} />
            {selectedIds.size > 0 ? `${selectedIds.size} selected` : "Select all"}
          </label>

          {isConfirmingDelete ? (
            <div className={styles.confirmRow}>
              <span className={styles.confirmText}>
                Delete {selectedIds.size} notification{selectedIds.size === 1 ? "" : "s"}?
              </span>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setIsConfirmingDelete(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.deleteConfirmButton}
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting…" : "Confirm Delete"}
              </button>
            </div>
          ) : (
            <div className={styles.toolbarActions}>
              <button
                type="button"
                className={styles.deleteSelectedButton}
                onClick={() => setIsConfirmingDelete(true)}
                disabled={selectedIds.size === 0}
              >
                Delete Selected{selectedIds.size > 0 ? ` (${selectedIds.size})` : ""}
              </button>
              <button type="button" className={styles.cancelButton} onClick={exitSelectMode}>
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {deleteError && (
        <p className={styles.deleteError} role="alert">
          {deleteError}
        </p>
      )}

      {notifications.length === 0 ? (
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <BellIcon />
          </div>
          <div>
            <h2 className={styles.emptyHeading}>No Notifications Yet</h2>
            <p className={styles.emptyText}>
              We&apos;ll let you know here whenever there&apos;s an update on your application or
              documents.
            </p>
          </div>
        </div>
      ) : (
        <div className={styles.list}>
          {notifications.map((n, index) => {
            const { tone, Icon } = getNotificationVisual(n.title);
            const isSelected = selectedIds.has(n.id);
            return (
              <div
                key={n.id}
                className={`${styles.item} ${styles[tone]} ${!n.is_read ? styles.unread : ""} ${
                  isSelected ? styles.selected : ""
                }`}
                style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
              >
                {selectMode && (
                  <label className={styles.itemCheckbox}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelected(n.id)}
                      aria-label={`Select notification: ${n.title}`}
                    />
                  </label>
                )}

                <div className={styles.iconWrap} aria-hidden="true">
                  <Icon className={styles.icon} />
                </div>

                <button type="button" className={styles.body} onClick={() => handleRowClick(n)}>
                  <div className={styles.titleRow}>
                    <p className={styles.title}>{n.title}</p>
                    {!n.is_read && <span className={styles.dot} aria-label="Unread" />}
                  </div>
                  <p className={styles.message}>{n.message}</p>
                  <p className={styles.date}>{formatDate(n.created_at)}</p>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
