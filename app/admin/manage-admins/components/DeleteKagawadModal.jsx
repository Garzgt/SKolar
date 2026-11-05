"use client";

import { useState } from "react";
import Modal from "@/shared/components/Modal";
import { AlertCircleIcon } from "@/shared/components/Icons";
import { deleteKagawad } from "@/shared/services/kagawadAccountService";
import styles from "./DeleteKagawadModal.module.css";

export default function DeleteKagawadModal({ kagawad, label, onClose, onDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    const result = await deleteKagawad(kagawad.id);
    setIsDeleting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onDeleted();
  };

  return (
    <Modal title="Delete SK Kagawad Account" onClose={onClose}>
      <div className={styles.warningBanner}>
        <AlertCircleIcon className={styles.warningIcon} />
        <p>This permanently deletes their login and cannot be undone.</p>
      </div>

      <p className={styles.lead}>
        You&apos;re about to permanently delete the account for <strong>{label}</strong>. They&apos;ll
        immediately lose access and won&apos;t be able to log in again - if they&apos;re still an active
        Kagawad, consider Deactivate instead, which is reversible. Any actions they&apos;ve already taken
        stay in the Audit Log, just attributed to &quot;Deleted admin&quot; instead of their name.
      </p>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.cancelButton} onClick={onClose} disabled={isDeleting}>
          Cancel
        </button>
        <button type="button" className={styles.deleteButton} onClick={handleDelete} disabled={isDeleting}>
          {isDeleting ? "Deleting…" : "Delete Permanently"}
        </button>
      </div>
    </Modal>
  );
}
