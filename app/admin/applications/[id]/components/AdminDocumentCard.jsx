"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/shared/components/StatusBadge";
import {
  FileTextIcon,
  EyeIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from "@/shared/components/Icons";
import { DOCUMENT_STATUS_CONFIG } from "@/shared/lib/constants";
import { verifyDocument } from "../../services/adminApplicationsService";
import styles from "./AdminDocumentCard.module.css";

const STATUS_ICON = {
  verified: CheckCircleIcon,
  needs_reupload: AlertCircleIcon,
};

export default function AdminDocumentCard({ docType, label, document, index }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [error, setError] = useState(null);

  const status = document?.status ?? "missing";
  const config = DOCUMENT_STATUS_CONFIG[status];
  const Icon = STATUS_ICON[status] ?? FileTextIcon;

  const handleVerify = async () => {
    setError(null);
    setIsSaving(true);
    const result = await verifyDocument({ documentId: document.id, status: "verified" });
    setIsSaving(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  const handleRequestReupload = async () => {
    if (!showNoteInput) {
      setShowNoteInput(true);
      return;
    }
    setError(null);
    setIsSaving(true);
    const result = await verifyDocument({
      documentId: document.id,
      status: "needs_reupload",
      adminNote: noteDraft,
    });
    setIsSaving(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setShowNoteInput(false);
    router.refresh();
  };

  return (
    <div
      className={`${styles.card} ${styles[status]}`}
      style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
    >
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon className={styles.icon} />
      </div>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <p className={styles.label}>{label}</p>
          <StatusBadge tone={config.tone}>{config.label}</StatusBadge>
        </div>

        {status === "needs_reupload" && document?.admin_note && (
          <p className={styles.adminNote}>Note sent: {document.admin_note}</p>
        )}

        {showNoteInput && (
          <textarea
            className={styles.noteInput}
            rows={2}
            placeholder="What needs to be fixed? (e.g. blurry photo, wrong file)"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
          />
        )}

        {error && <p className={styles.error}>{error}</p>}

        {document && (
          <div className={styles.actions}>
            {document.viewUrl && (
              <a
                href={document.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.viewLink}
              >
                <EyeIcon className={styles.actionIcon} />
                View
              </a>
            )}
            <button
              type="button"
              className={styles.verifyButton}
              onClick={handleVerify}
              disabled={isSaving || status === "verified"}
            >
              {isSaving && !showNoteInput ? "Saving…" : "Verify"}
            </button>
            <button
              type="button"
              className={styles.reuploadButton}
              onClick={handleRequestReupload}
              disabled={isSaving || (showNoteInput && !noteDraft.trim())}
            >
              {isSaving && showNoteInput
                ? "Sending…"
                : showNoteInput
                  ? "Send"
                  : "Request Re-upload"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
