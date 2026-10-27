import Link from "next/link";
import StatusBadge from "@/shared/components/StatusBadge";
import { GraduationCapIcon, CreditCardIcon, BellIcon, ClipboardCheckIcon } from "@/shared/components/Icons";
import { APPLICATION_STATUS_TONE, APPLICATION_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./ScholarSummaryCards.module.css";

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getNextUpdateMessage(application) {
  if (!application) {
    return "Apply now to start your scholarship journey.";
  }
  switch (application.status) {
    case "draft":
      return "Finish and submit your application.";
    case "pending_review":
      return "We'll notify you once your documents are reviewed.";
    case "needs_reupload":
      return "Please re-upload the requested documents.";
    case "for_interview":
      return application.interview_at
        ? `Interview: ${formatDateTime(application.interview_at)}`
        : "Your interview will be scheduled soon.";
    case "approved":
      return "You're an active scholar! Watch for stipend release updates.";
    case "rejected":
      return application.remarks || "Your application was not approved this period.";
    default:
      return "Check back soon for updates.";
  }
}

const DISBURSEMENT_TONE = {
  pending: "warning",
  success: "success",
  failed: "danger",
};

const DISBURSEMENT_LABEL = {
  pending: "Pending",
  success: "Released",
  failed: "Failed",
};

export default function ScholarSummaryCards({ application, disbursement }) {
  const stipend = application?.application_periods?.stipend_amount;

  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <ClipboardCheckIcon className={styles.icon} />
        </div>
        <p className={styles.label}>Application Status</p>
        {application ? (
          <StatusBadge tone={APPLICATION_STATUS_TONE[application.status]}>
            {APPLICATION_STATUS_LABEL[application.status]}
          </StatusBadge>
        ) : (
          <Link href="/scholar/application" className={styles.cta}>
            Apply now →
          </Link>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <GraduationCapIcon className={styles.icon} />
        </div>
        <p className={styles.label}>Scholarship Amount</p>
        <p className={styles.value}>{stipend ? `${formatPeso(stipend)} / sem` : "—"}</p>
      </div>

      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <CreditCardIcon className={styles.icon} />
        </div>
        <p className={styles.label}>Payment Status</p>
        {disbursement ? (
          <StatusBadge tone={DISBURSEMENT_TONE[disbursement.status]}>
            {DISBURSEMENT_LABEL[disbursement.status]}
          </StatusBadge>
        ) : (
          <p className={styles.value}>No payment yet</p>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <BellIcon className={styles.icon} />
        </div>
        <p className={styles.label}>Next Update</p>
        <p className={styles.valueSmall}>{getNextUpdateMessage(application)}</p>
      </div>
    </div>
  );
}
