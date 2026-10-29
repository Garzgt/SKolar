"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import StatusBadge from "@/shared/components/StatusBadge";
import { APPLICATION_STATUS_TONE, APPLICATION_STATUS_LABEL } from "@/shared/lib/constants";
import { decideApplication } from "../../services/adminApplicationsService";
import styles from "./DecisionPanel.module.css";

const STATUS_OPTIONS = [
  "pending_review",
  "needs_reupload",
  "for_interview",
  "approved",
  "rejected",
];

// Approve/reject are the two decisions that actually change a real
// applicant's outcome (money eventually released, or a turned-down
// application) - everything else is routine status progression an admin
// can freely revise later, so only these two get a confirm step.
const CONFIRM_REQUIRED_STATUSES = new Set(["approved", "rejected"]);

function toLocalDateTimeInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function DecisionPanel({ application }) {
  const router = useRouter();
  const [status, setStatus] = useState(application.status);
  const [interviewAt, setInterviewAt] = useState(toLocalDateTimeInput(application.interview_at));
  const [remarks, setRemarks] = useState(application.remarks ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [savedStatus, setSavedStatus] = useState(application.status);
  const [isConfirming, setIsConfirming] = useState(false);

  const hasChanges =
    status !== savedStatus ||
    (status === "for_interview" && interviewAt !== toLocalDateTimeInput(application.interview_at)) ||
    (status === "rejected" && remarks !== (application.remarks ?? ""));

  const reasonMissing = status === "rejected" && remarks.trim().length === 0;

  const performSave = async () => {
    setError(null);
    setIsSaving(true);
    const result = await decideApplication({
      applicationId: application.id,
      status,
      remarks,
      interviewAt,
    });
    setIsSaving(false);
    setIsConfirming(false);

    if (result?.error) {
      setError(result.error);
      return;
    }
    setSavedStatus(status);
    router.refresh();
  };

  const handleSaveClick = () => {
    if (CONFIRM_REQUIRED_STATUSES.has(status)) {
      setIsConfirming(true);
      return;
    }
    performSave();
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.heading}>Decision</h2>
        <StatusBadge tone={APPLICATION_STATUS_TONE[savedStatus]}>
          {APPLICATION_STATUS_LABEL[savedStatus]}
        </StatusBadge>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="decision-status">
          Status
        </label>
        <select
          id="decision-status"
          className={styles.select}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {APPLICATION_STATUS_LABEL[opt]}
            </option>
          ))}
        </select>
      </div>

      {status === "for_interview" && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="decision-interview">
            Interview date &amp; time
          </label>
          <input
            id="decision-interview"
            type="datetime-local"
            className={styles.input}
            value={interviewAt}
            onChange={(e) => setInterviewAt(e.target.value)}
          />
        </div>
      )}

      {status === "rejected" && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="decision-remarks">
            Reason for rejection
          </label>
          <textarea
            id="decision-remarks"
            className={styles.textarea}
            rows={3}
            placeholder="Explain why this application was rejected…"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          {reasonMissing && <p className={styles.hint}>Enter a reason to continue.</p>}
        </div>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {isConfirming ? (
        <div className={styles.confirmPanel}>
          <p className={styles.confirmText}>
            {status === "approved"
              ? "Approve this application? The applicant will be notified and becomes payable from Disbursements."
              : "Reject this application? The applicant will be notified with the reason above."}
          </p>
          <div className={styles.confirmActions}>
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
              className={status === "approved" ? styles.confirmApprove : styles.confirmReject}
              onClick={performSave}
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : `Confirm ${status === "approved" ? "Approval" : "Rejection"}`}
            </button>
          </div>
        </div>
      ) : (
        <Button
          variant="primary"
          fullWidth
          onClick={handleSaveClick}
          disabled={isSaving || !hasChanges || reasonMissing}
        >
          Save Decision
        </Button>
      )}
    </div>
  );
}
