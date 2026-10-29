import Link from "next/link";
import StatusBadge from "@/shared/components/StatusBadge";
import { ArrowLeftIcon, UsersIcon, WalletIcon, CreditCardIcon } from "@/shared/components/Icons";
import { PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import styles from "./DisbursementPeriodHeader.module.css";

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DisbursementPeriodHeader({ period }) {
  const overBudget = period.budgetLeft < 0;

  return (
    <div className={styles.wrap}>
      <Link href="/admin/disbursements" className={styles.backLink}>
        <ArrowLeftIcon className={styles.backIcon} />
        All Periods
      </Link>

      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.heading}>
            {period.semester} {period.school_year}
          </h1>
          <p className={styles.subtext}>Approved scholars for this period, ready to be paid.</p>
        </div>
        <StatusBadge tone={PERIOD_STATUS_TONE[period.status]}>{PERIOD_STATUS_LABEL[period.status]}</StatusBadge>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrap}>
            <UsersIcon className={styles.statIcon} />
          </div>
          <p className={styles.statLabel}>Slots Filled</p>
          <p className={styles.statValue}>
            {period.approvedCount} / {period.slots}
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIconWrap}>
            <WalletIcon className={styles.statIcon} />
          </div>
          <p className={styles.statLabel}>Disbursed</p>
          <p className={styles.statValue}>{formatPeso(period.disbursedTotal)}</p>
        </div>

        <div className={`${styles.statCard} ${overBudget ? styles.overBudget : ""}`}>
          <div className={styles.statIconWrap}>
            <CreditCardIcon className={styles.statIcon} />
          </div>
          <p className={styles.statLabel}>Budget Left</p>
          <p className={styles.statValue}>
            {overBudget ? `${formatPeso(Math.abs(period.budgetLeft))} over` : formatPeso(period.budgetLeft)}
          </p>
          <p className={styles.statSubtext}>of {formatPeso(period.budget)} total</p>
        </div>
      </div>
    </div>
  );
}
