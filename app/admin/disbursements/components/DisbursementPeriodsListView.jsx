import Link from "next/link";
import StatusBadge from "@/shared/components/StatusBadge";
import { WalletIcon } from "@/shared/components/Icons";
import { PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./DisbursementPeriodsListView.module.css";

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DisbursementPeriodsListView({ periods }) {
  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Disbursements</h1>
      <p className={styles.subtext}>Pick a scholarship period to pay out its approved scholars.</p>

      {periods.length === 0 ? (
        <div className={styles.emptyCard}>
          <p className={styles.emptyText}>No scholarship periods yet.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {periods.map((period, index) => {
            const unpaidCount = period.approvedCount - period.disbursedCount;
            return (
              <Link
                key={period.id}
                href={`/admin/disbursements/${period.id}`}
                className={styles.row}
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
              >
                <div className={styles.iconWrap} aria-hidden="true">
                  <WalletIcon className={styles.icon} />
                </div>

                <div className={styles.rowMain}>
                  <p className={styles.name}>
                    {period.semester} {period.school_year}
                  </p>
                  <p className={styles.meta}>
                    {period.approvedCount}/{period.slots} slots filled • {formatPeso(period.disbursedTotal)} of{" "}
                    {formatPeso(period.budget)} budget spent
                  </p>
                </div>

                <div className={styles.rowSide}>
                  {unpaidCount > 0 && (
                    <span className={styles.unpaidTag}>
                      {unpaidCount} to pay
                    </span>
                  )}
                  <StatusBadge tone={PERIOD_STATUS_TONE[period.status]}>
                    {PERIOD_STATUS_LABEL[period.status]}
                  </StatusBadge>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
