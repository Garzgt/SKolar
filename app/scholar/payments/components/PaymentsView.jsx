import StatusBadge from "@/shared/components/StatusBadge";
import { WalletIcon, DownloadIcon } from "@/shared/components/Icons";
import { DISBURSEMENT_STATUS_CONFIG } from "@/shared/lib/constants";
import styles from "./PaymentsView.module.css";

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

export default function PaymentsView({ applications }) {
  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Payments</h1>
      <p className={styles.subtext}>Your scholarship stipend disbursements.</p>

      {applications.length === 0 ? (
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <WalletIcon />
          </div>
          <div>
            <h2 className={styles.emptyHeading}>No Payments Yet</h2>
            <p className={styles.emptyText}>
              Once an application of yours is approved, your stipend payouts will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className={styles.list}>
          {applications.map((app, index) => {
            const status = app.disbursement?.status ?? "none";
            const config = DISBURSEMENT_STATUS_CONFIG[status];
            return (
              <div
                key={app.id}
                className={`${styles.card} ${styles[status]}`}
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
              >
                <div className={styles.iconWrap} aria-hidden="true">
                  <WalletIcon className={styles.icon} />
                </div>
                <div className={styles.body}>
                  <div className={styles.titleRow}>
                    <p className={styles.period}>
                      {app.application_periods?.semester} {app.application_periods?.school_year}
                    </p>
                    <StatusBadge tone={config.tone}>{config.label}</StatusBadge>
                  </div>
                  <p className={styles.amount}>{formatPeso(app.application_periods?.stipend_amount ?? 0)} stipend</p>
                  {status === "success" && app.disbursement?.released_at && (
                    <p className={styles.note}>Sent on {formatDate(app.disbursement.released_at)}</p>
                  )}
                  {status === "success" && app.disbursement?.id && (
                    <a
                      href={`/api/receipts/${app.disbursement.id}`}
                      className={styles.receiptLink}
                    >
                      <DownloadIcon className={styles.receiptIcon} />
                      Download Receipt (PDF)
                    </a>
                  )}
                  {status === "pending" && <p className={styles.note}>Your payout is being processed.</p>}
                  {status === "none" && <p className={styles.note}>Not yet disbursed by the SK office.</p>}
                  {status === "failed" && (
                    <p className={styles.note}>The transfer didn&apos;t go through — the SK office will follow up.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
