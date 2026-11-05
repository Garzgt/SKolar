"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/shared/components/StatusBadge";
import { setKagawadActive } from "@/shared/services/kagawadAccountService";
import styles from "./KagawadTable.module.css";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function kagawadName(k) {
  return [k.first_name, k.last_name].filter(Boolean).join(" ") || "Unnamed Kagawad";
}

export default function KagawadRow({ kagawad, index }) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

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
          {kagawadName(kagawad)}
          <StatusBadge tone={kagawad.isActive ? "success" : "danger"}>
            {kagawad.isActive ? "Active" : "Deactivated"}
          </StatusBadge>
        </p>
        <p className={styles.meta}>
          {kagawad.email ?? "No email on file"} • Added {formatDate(kagawad.created_at)}
        </p>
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
          <button
            type="button"
            className={kagawad.isActive ? styles.deleteButton : styles.toggleButton}
            onClick={() => setIsConfirming(true)}
          >
            {kagawad.isActive ? "Deactivate" : "Reactivate"}
          </button>
        )}
      </div>
    </div>
  );
}
