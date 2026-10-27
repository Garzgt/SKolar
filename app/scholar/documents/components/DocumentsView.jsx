import Link from "next/link";
import { FolderIcon } from "@/shared/components/Icons";
import { DOCUMENT_TYPES } from "@/shared/lib/constants";
import DocumentCard from "./DocumentCard";
import styles from "./DocumentsView.module.css";

export default function DocumentsView({ application, documents }) {
  if (!application) {
    return (
      <div className={styles.wrap}>
        <h1 className={styles.heading}>Documents</h1>
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <FolderIcon />
          </div>
          <div>
            <h2 className={styles.emptyHeading}>No Application Yet</h2>
            <p className={styles.emptyText}>
              Submit an application first — you&apos;ll be able to upload your documents here
              once you have one.
            </p>
            <p className={styles.emptyHint}>
              <Link href="/scholar/application">Go to My Application</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const byType = new Map(documents.map((d) => [d.doc_type, d]));
  const submittedCount = documents.length;
  const totalCount = DOCUMENT_TYPES.length;
  const progressPercent = Math.round((submittedCount / totalCount) * 100);

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>Documents</h1>
          <p className={styles.subtext}>
            Upload the requirements below. Accepted formats: JPG, PNG, PDF — up to 5MB each.
          </p>
        </div>

        <div className={styles.progress}>
          <div className={styles.progressNumbers}>
            <span className={styles.progressValue}>{submittedCount}</span>
            <span className={styles.progressTotal}>/ {totalCount} submitted</span>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        {DOCUMENT_TYPES.map((type, index) => (
          <DocumentCard
            key={type.key}
            index={index}
            docType={type.key}
            label={type.label}
            hint={type.hint}
            document={byType.get(type.key) ?? null}
            applicationId={application.id}
          />
        ))}
      </div>
    </div>
  );
}
