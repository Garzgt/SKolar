import Link from "next/link";
import { DOCUMENT_TYPES } from "@/shared/lib/constants";
import ApplicantInfoCard from "./ApplicantInfoCard";
import AdminDocumentCard from "./AdminDocumentCard";
import DecisionPanel from "./DecisionPanel";
import styles from "./ApplicationDetailView.module.css";

export default function ApplicationDetailView({ application, documents }) {
  const byType = new Map(documents.map((d) => [d.doc_type, d]));
  const submittedCount = documents.length;
  const totalCount = DOCUMENT_TYPES.length;

  return (
    <div className={styles.layout}>
      <div className={styles.mainColumn}>
        <Link href="/admin/applications" className={styles.backLink}>
          ← Back to Applications
        </Link>

        <ApplicantInfoCard application={application} />

        <div className={styles.docsHeader}>
          <h2 className={styles.docsHeading}>Documents</h2>
          <span className={styles.docsCount}>
            {submittedCount} / {totalCount} submitted
          </span>
        </div>

        <div className={styles.docsGrid}>
          {DOCUMENT_TYPES.map((type, index) => (
            <AdminDocumentCard
              key={type.key}
              index={index}
              docType={type.key}
              label={type.label}
              document={byType.get(type.key) ?? null}
            />
          ))}
        </div>
      </div>

      <DecisionPanel application={application} />
    </div>
  );
}
