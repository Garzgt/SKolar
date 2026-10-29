"use client";

import { useEffect, useState } from "react";
import Modal from "@/shared/components/Modal";
import { AlertCircleIcon } from "@/shared/components/Icons";
import { getPeriodDeleteImpact, deletePeriod } from "../services/adminPeriodsService";
import styles from "./DeletePeriodModal.module.css";

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DeletePeriodModal({ period, onClose, onDeleted }) {
  const periodLabel = `${period.semester} ${period.school_year}`;

  const [impact, setImpact] = useState(null);
  const [isLoadingImpact, setIsLoadingImpact] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [confirmText, setConfirmText] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getPeriodDeleteImpact(period.id);
      if (cancelled) return;
      if (result.error) {
        setError(result.error);
      } else {
        setImpact(result);
      }
      setIsLoadingImpact(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [period.id]);

  const canConfirm = confirmText.trim() === periodLabel;

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    const result = await deletePeriod(period.id);
    setIsDeleting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onDeleted();
  };

  return (
    <Modal title="Delete Scholarship Period" onClose={onClose}>
      <div className={styles.warningBanner}>
        <AlertCircleIcon className={styles.warningIcon} />
        <p>This permanently deletes real records and cannot be undone.</p>
      </div>

      <p className={styles.lead}>
        You&apos;re about to delete <strong>{periodLabel}</strong> itself, along with everything inside
        it. Scholars&apos; accounts are untouched — only data scoped to this period goes with it.
        Permanently deleted:
      </p>

      {isLoadingImpact ? (
        <p className={styles.loadingText}>Checking what&apos;s tied to this period…</p>
      ) : impact ? (
        <ul className={styles.impactList}>
          <li>
            <strong>{impact.applicationCount}</strong> application{impact.applicationCount === 1 ? "" : "s"}{" "}
            (every status — pending, approved, rejected) and their uploaded document records
          </li>
          <li>
            <strong>{impact.disbursedCount}</strong> completed payout{impact.disbursedCount === 1 ? "" : "s"}
            {impact.disbursedCount > 0 && <> totaling {formatPeso(impact.disbursedTotal)}</>}
          </li>
        </ul>
      ) : null}

      <div className={styles.confirmField}>
        <label className={styles.confirmLabel} htmlFor="delete-period-confirm">
          Type <strong>{periodLabel}</strong> to confirm
        </label>
        <input
          id="delete-period-confirm"
          type="text"
          className={styles.confirmInput}
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          autoComplete="off"
          disabled={isDeleting}
        />
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.cancelButton} onClick={onClose} disabled={isDeleting}>
          Cancel
        </button>
        <button
          type="button"
          className={styles.deleteButton}
          onClick={handleDelete}
          disabled={isDeleting || isLoadingImpact || !canConfirm}
        >
          {isDeleting ? "Deleting…" : "Delete Permanently"}
        </button>
      </div>
    </Modal>
  );
}
