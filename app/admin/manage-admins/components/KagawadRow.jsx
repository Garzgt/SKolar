"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/shared/components/StatusBadge";
import { setKagawadActive } from "@/shared/services/kagawadAccountService";
import DeleteKagawadModal from "./DeleteKagawadModal";
import styles from "./KagawadTable.module.css";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export default function KagawadRow({ kagawad, index }) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [error, setError] = useState(null);

  const fullName = [kagawad.first_name, kagawad.last_name].filter(Boolean).join(" ");
  // A Kagawad might log in and never get around to filling out their Profile
  // page's name fields - that's independent of whether they've logged in at
  // all, so this falls back to their email (already known at invite time)
  // without claiming anything about login status.
  const hasName = Boolean(fullName);
  const title = hasName ? fullName : kagawad.email ?? "Unknown";
  const metaParts = [
    ...(hasName ? [kagawad.email ?? "No email on file"] : []),
    `Added ${formatDate(kagawad.created_at)}`,
    kagawad.lastSignInAt ? `Last login ${formatDate(kagawad.lastSignInAt)}` : "Never logged in",
  ];

  const handleToggleActive = async () => {
    setError(null);
    setIsSaving(true);
    const result = await setKagawadActive(kagawad.id, !kagawad.isActive);
    setIsSaving(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setIsConfirming(false);
    router.refresh();
  };

  return (
    <div className={styles.row} style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}>
      <div className={styles.rowMain}>
        <p className={styles.name}>
          {title}
          <StatusBadge tone={kagawad.isActive ? "success" : "danger"}>
            {kagawad.isActive ? "Active" : "Deactivated"}
          </StatusBadge>
        </p>
        <p className={styles.meta}>{metaParts.join(" • ")}</p>
        {error && <p className={styles.error}>{error}</p>}
      </div>

      <div className={styles.actions}>
        {isConfirming ? (
          <>
            <span className={styles.confirmText}>
              {kagawad.isActive ? "Deactivate this account?" : "Reactivate this account?"}
            </span>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setIsConfirming(false)}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="button"
              className={kagawad.isActive ? styles.deleteConfirmButton : styles.toggleButton}
              onClick={handleToggleActive}
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : kagawad.isActive ? "Confirm Deactivate" : "Confirm Reactivate"}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={kagawad.isActive ? styles.deleteButton : styles.toggleButton}
              onClick={() => setIsConfirming(true)}
            >
              {kagawad.isActive ? "Deactivate" : "Reactivate"}
            </button>
            <button type="button" className={styles.deletePermanentButton} onClick={() => setIsDeleteOpen(true)}>
              Delete
            </button>
          </>
        )}
      </div>

      {isDeleteOpen && (
        <DeleteKagawadModal
          kagawad={kagawad}
          label={title}
          onClose={() => setIsDeleteOpen(false)}
          onDeleted={() => {
            setIsDeleteOpen(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
