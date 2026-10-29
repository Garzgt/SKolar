"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/shared/components/Icons";
import styles from "./Modal.module.css";

// This app otherwise confirms destructive actions with an inline panel in
// the flow of the page (see e.g. AnnouncementRow, DisbursementRow) - this
// true overlay modal is reserved for actions severe enough to warrant
// blocking the whole page, not a per-row nicety. Portals to document.body
// so position: fixed can't get trapped inside an ancestor's transform.
export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return createPortal(
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
            <XIcon />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    document.body
  );
}
