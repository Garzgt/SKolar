import Link from "next/link";
import Button from "@/shared/components/Button";
import StatusBadge from "@/shared/components/StatusBadge";
import { FolderIcon } from "@/shared/components/Icons";
import { APPLICATION_STATUS_TONE, APPLICATION_STATUS_LABEL } from "@/shared/lib/constants";
import ApplicationSidebar from "./ApplicationSidebar";
import styles from "./SubmittedApplicationView.module.css";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function SubmittedApplicationView({
  application,
  period,
  slotsLeft,
  documentsSubmitted,
  requiredDocsTotal,
}) {
  const totalDocs = requiredDocsTotal ?? 0;
  const docsPercent =
    documentsSubmitted != null && totalDocs > 0
      ? Math.round((documentsSubmitted / totalDocs) * 100)
      : 0;
  const docsComplete = documentsSubmitted != null && totalDocs > 0 && documentsSubmitted >= totalDocs;

  return (
    <div className={styles.layout}>
      <div className={styles.formColumn}>
        <h1 className={styles.heading}>My Application</h1>
        <p className={styles.subtext}>
          {period.semester} {period.school_year}
        </p>

        <div className={styles.card}>
          <div className={styles.statusRow}>
            <StatusBadge tone={APPLICATION_STATUS_TONE[application.status]}>
              {APPLICATION_STATUS_LABEL[application.status]}
            </StatusBadge>
            <span className={styles.submittedDate}>
              Submitted {formatDate(application.submitted_at)}
            </span>
          </div>

          {application.status === "rejected" && application.remarks && (
            <p className={styles.remark}>Reason: {application.remarks}</p>
          )}
          {application.status === "needs_reupload" && (
            <p className={styles.remark}>
              One or more documents need to be re-uploaded. Visit the{" "}
              <Link href="/scholar/documents" className={styles.remarkLink}>
                Documents
              </Link>{" "}
              page for details.
            </p>
          )}

          <dl className={styles.summary}>
            <div className={styles.row}>
              <dt>School</dt>
              <dd>{application.school}</dd>
            </div>
            <div className={styles.row}>
              <dt>Course</dt>
              <dd>{application.course}</dd>
            </div>
            <div className={styles.row}>
              <dt>Year level</dt>
              <dd>{application.year_level}</dd>
            </div>
            {application.gwa && (
              <div className={styles.row}>
                <dt>GWA</dt>
                <dd>{application.gwa}</dd>
              </div>
            )}
            <div className={styles.row}>
              <dt>E-wallet</dt>
              <dd>
                {application.ewallet_type === "gcash" ? "GCash" : "Maya"} —{" "}
                {application.ewallet_name}
              </dd>
            </div>
          </dl>
        </div>

        <p className={styles.note}>
          Your application details are locked once submitted. Contact the SK office if something
          needs correcting.
        </p>

        {documentsSubmitted != null && (
          <div className={styles.nextStep}>
            <div className={styles.nextStepIcon} aria-hidden="true">
              <FolderIcon />
            </div>

            <div className={styles.nextStepBody}>
              <p className={styles.nextStepLabel}>Next step</p>
              <h2 className={styles.nextStepHeading}>
                {docsComplete
                  ? "All documents submitted"
                  : documentsSubmitted === 0
                    ? "Upload your required documents"
                    : "Continue uploading your documents"}
              </h2>
              <p className={styles.nextStepText}>
                {docsComplete
                  ? "You've submitted all required documents. We'll review them along with your application."
                  : `You've submitted ${documentsSubmitted} of ${totalDocs} required documents. Finish the rest so your application can be reviewed.`}
              </p>
              <div className={styles.nextStepProgress}>
                <div className={styles.nextStepFill} style={{ width: `${docsPercent}%` }} />
              </div>
            </div>

            <Button href="/scholar/documents" variant="primary" className={styles.nextStepButton}>
              {documentsSubmitted === 0 ? "Upload Now" : "Go to Documents"}
            </Button>
          </div>
        )}
      </div>

      <ApplicationSidebar period={period} slotsLeft={slotsLeft} />
    </div>
  );
}
