import Link from "next/link";
import { getRequiredDocumentTypes, calculateAge } from "@/shared/lib/constants";
import ApplicantInfoCard from "./ApplicantInfoCard";
import AdminDocumentCard from "./AdminDocumentCard";
import DecisionPanel from "./DecisionPanel";
import styles from "./ApplicationDetailView.module.css";

export default function ApplicationDetailView({ application, documents }) {
  // Same required-doc rules as the scholar's own Documents page and the
  // submitted-application summary, so what the admin sees as "missing"
  // always matches what the scholar was actually asked to upload.
  const requiredTypes = getRequiredDocumentTypes({
    age: calculateAge(application.profiles?.birthdate),
    requireGwa: application.application_periods?.require_gwa,
  });
  const requiredKeys = new Set(requiredTypes.map((t) => t.key));
  const byType = new Map(documents.map((d) => [d.doc_type, d]));
  const submittedCount = documents.filter((d) => requiredKeys.has(d.doc_type)).length;
  const totalCount = requiredTypes.length;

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
          {requiredTypes.map((type, index) => (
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
