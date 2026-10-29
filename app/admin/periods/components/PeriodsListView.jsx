"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/shared/components/Button";
import StatusBadge from "@/shared/components/StatusBadge";
import { PlusIcon, CalendarIcon, TrashIcon } from "@/shared/components/Icons";
import { PERIOD_STATUS_TONE, PERIOD_STATUS_LABEL } from "@/shared/lib/constants";
import DeletePeriodModal from "./DeletePeriodModal";
import styles from "./PeriodsListView.module.css";

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function PeriodsListView({ periods }) {
  const router = useRouter();
  const [periodToDelete, setPeriodToDelete] = useState(null);

  const handleDeleted = () => {
    setPeriodToDelete(null);
    router.refresh();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>Scholarship Periods</h1>
          <p className={styles.subtext}>Open, close, and manage application periods.</p>
        </div>
        <Button href="/admin/periods/new">
          <PlusIcon className={styles.btnIcon} />
          New Period
        </Button>
      </div>

      {periods.length === 0 ? (
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <CalendarIcon />
          </div>
          <div>
            <h2 className={styles.emptyHeading}>No Periods Yet</h2>
            <p className={styles.emptyText}>
              Create a scholarship period to let applicants start applying.
            </p>
          </div>
          <Button href="/admin/periods/new">Create the first period</Button>
        </div>
      ) : (
        <div className={styles.list}>
          {periods.map((period, index) => (
            <div
              key={period.id}
              className={styles.row}
              style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
            >
              <Link href={`/admin/periods/${period.id}/edit`} className={styles.rowLink}>
                <div className={styles.rowMain}>
                  <p className={styles.name}>
                    {period.semester} {period.school_year}
                    <span className={styles.typeTag}>{period.type === "new" ? "New" : "Renewal"}</span>
                  </p>
                  <p className={styles.meta}>
                    {formatDate(period.open_date)} – {formatDate(period.close_date)} •{" "}
                    {period.approvedCount}/{period.slots} slots filled • {formatPeso(period.stipend_amount)}{" "}
                    stipend
                  </p>
                </div>
              </Link>

              <div className={styles.rowSide}>
                <StatusBadge tone={PERIOD_STATUS_TONE[period.status]}>
                  {PERIOD_STATUS_LABEL[period.status]}
                </StatusBadge>
                <span className={styles.appCount}>
                  {period.totalApplications} application{period.totalApplications === 1 ? "" : "s"}
                </span>
                <button
                  type="button"
                  className={styles.deleteTrigger}
                  onClick={() => setPeriodToDelete(period)}
                  aria-label={`Delete ${period.semester} ${period.school_year}`}
                >
                  <TrashIcon className={styles.deleteIcon} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {periodToDelete && (
        <DeletePeriodModal
          period={periodToDelete}
          onClose={() => setPeriodToDelete(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
