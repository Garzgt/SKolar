"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/shared/components/StatusBadge";
import {
  FileTextIcon,
  UploadIcon,
  EyeIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from "@/shared/components/Icons";
import { DOCUMENT_STATUS_CONFIG } from "@/shared/lib/constants";
import { uploadDocument } from "../services/documentService";
import styles from "./DocumentCard.module.css";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,application/pdf";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const STATUS_ICON = {
  verified: CheckCircleIcon,
  needs_reupload: AlertCircleIcon,
};

export default function DocumentCard({ docType, label, hint, document, applicationId, index }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);

  const status = document?.status ?? "missing";
  const config = DOCUMENT_STATUS_CONFIG[status];
  const hasFile = Boolean(document);
  const Icon = STATUS_ICON[status] ?? FileTextIcon;

  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("File is too large. Max size is 5MB.");
      return;
    }

    setError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("docType", docType);
    formData.append("applicationId", applicationId);

    const result = await uploadDocument(formData);
    setIsUploading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  return (
    <div
      className={`${styles.card} ${styles[status]}`}
      style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
    >
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon className={styles.icon} />
      </div>

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <p className={styles.label}>{label}</p>
          <StatusBadge tone={config.tone}>{config.label}</StatusBadge>
        </div>
        <p className={styles.hint}>{hint}</p>

        {status === "needs_reupload" && document?.admin_note && (
          <p className={styles.adminNote}>Reason: {document.admin_note}</p>
        )}

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          {hasFile && document.viewUrl && (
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
            className={styles.uploadButton}
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <span className={styles.spinner} aria-hidden="true" />
            ) : (
              <UploadIcon className={styles.actionIcon} />
            )}
            {isUploading ? "Uploading…" : hasFile ? "Replace" : "Upload"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className={styles.hiddenInput}
            onChange={handleChange}
            aria-label={`Upload ${label}`}
          />
        </div>
      </div>
    </div>
  );
}
