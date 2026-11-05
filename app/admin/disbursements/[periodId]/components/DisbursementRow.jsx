"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import StatusBadge from "@/shared/components/StatusBadge";
import { WalletIcon, AlertCircleIcon, XIcon, DownloadIcon } from "@/shared/components/Icons";
import { DISBURSEMENT_STATUS_CONFIG } from "@/shared/lib/constants";
import { disburseApplication } from "../../services/adminDisbursementsService";
import styles from "./DisbursementRow.module.css";

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function applicantName(profile) {
  if (!profile) return "Unknown applicant";
  return [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Unknown applicant";
}

export default function DisbursementRow({ application, index, stipendAmount }) {
  const router = useRouter();
  const status = application.disbursement?.status ?? "none";
  const config = DISBURSEMENT_STATUS_CONFIG[status];
  const defaultAmount = stipendAmount ?? 0;

  const [isConfirming, setIsConfirming] = useState(false);
  const [amount, setAmount] = useState(String(defaultAmount));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const canDisburse = status === "none" || status === "failed";
  const applicant = applicantName(application.profiles);

  useEffect(() => {
    if (!isZoomed) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsZoomed(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomed]);

  const handleConfirm = async () => {
    setError(null);
    if (!(Number(amount) > 0)) {
      setError("Enter a valid amount.");
      return;
    }
    setIsSaving(true);
    const result = await disburseApplication({ applicationId: application.id, amount });
    setIsSaving(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setIsConfirming(false);
    router.refresh();
  };

  return (
    <div
      className={`${styles.card} ${styles[status]}`}
      style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
    >
      <div className={styles.iconWrap} aria-hidden="true">
        <WalletIcon className={styles.icon} />
      </div>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <div>
            <p className={styles.name}>{applicant}</p>
            <p className={styles.meta}>
              {application.ewallet_type === "gcash" ? "GCash" : "Maya"} • {application.ewallet_name} •{" "}
              {application.ewallet_number}
            </p>
          </div>
          <StatusBadge tone={config.tone}>{config.label}</StatusBadge>
        </div>

        {status === "success" && application.disbursement && (
          <>
            <p className={styles.successNote}>
              {formatPeso(application.disbursement.amount)} sent on {formatDate(application.disbursement.released_at)}
            </p>
            <a href={`/api/receipts/${application.disbursement.id}`} className={styles.receiptLink}>
              <DownloadIcon className={styles.receiptIcon} />
              Download Receipt (PDF)
            </a>
          </>
        )}

        {status === "failed" && application.disbursement?.failure_reason && (
          <p className={styles.failNote}>Reason: {application.disbursement.failure_reason}</p>
        )}

        {status === "pending" && <p className={styles.pendingNote}>Waiting on Xendit to confirm the transfer.</p>}

        {isConfirming && (
          <div className={styles.confirmPanel}>
            <label className={styles.label} htmlFor={`amount-${application.id}`}>
              Amount to send
            </label>
            <input
              id={`amount-${application.id}`}
              type="number"
              min="0"
              step="0.01"
              className={styles.amountInput}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            {Number(amount) > 0 && Number(amount) !== defaultAmount && (
              <p className={styles.amountWarning}>
                This differs from the standard stipend of {formatPeso(defaultAmount)} — double-check
                before sending.
              </p>
            )}
          </div>
        )}

        {error && <p className={styles.error}>{error}</p>}

        {canDisburse && (
          <div className={styles.actions}>
            {isConfirming ? (
              <>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setIsConfirming(false);
                    setError(null);
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button type="button" className={styles.confirmButton} onClick={handleConfirm} disabled={isSaving}>
                  {isSaving ? "Sending…" : `Confirm ${formatPeso(Number(amount) || 0)}`}
                </button>
              </>
            ) : (
              <button type="button" className={styles.disburseButton} onClick={() => setIsConfirming(true)}>
                {status === "failed" ? "Retry Disbursement" : "Disburse"}
              </button>
            )}
          </div>
        )}
      </div>

      {application.qrUrl ? (
        <button
          type="button"
          className={styles.qrThumb}
          onClick={() => setIsZoomed(true)}
          aria-label={`View ${applicant}'s e-wallet QR code`}
        >
          <img src={application.qrUrl} alt={`${applicant}'s e-wallet QR code`} className={styles.qrImage} />
        </button>
      ) : (
        <div className={styles.qrMissing} title="No e-wallet QR uploaded" aria-label="No e-wallet QR uploaded">
          <AlertCircleIcon className={styles.qrMissingIcon} />
          <span className={styles.qrMissingLabel}>No QR</span>
        </div>
      )}

      {isZoomed &&
        application.qrUrl &&
        createPortal(
          <div className={styles.lightboxBackdrop} onClick={() => setIsZoomed(false)}>
            <div className={styles.lightboxPanel} onClick={(e) => e.stopPropagation()}>
              <div className={styles.lightboxHeader}>
                <p className={styles.lightboxTitle}>{applicant}&apos;s e-wallet QR</p>
                <button
                  type="button"
                  className={styles.lightboxClose}
                  onClick={() => setIsZoomed(false)}
                  aria-label="Close"
                >
                  <XIcon />
                </button>
              </div>
              <img
                src={application.qrUrl}
                alt={`${applicant}'s e-wallet QR code, enlarged`}
                className={styles.lightboxImage}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
