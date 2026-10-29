import { notFound } from "next/navigation";
import PeriodForm from "../../components/PeriodForm";
import { getPeriodDetail } from "../../services/adminPeriodsService";
import styles from "./EditPeriodPage.module.css";

export const metadata = {
  title: "Edit Scholarship Period — SKolar Admin",
};

// Reads the period's live data, so this route can't be served from a static shell.
export const instant = false;

export default async function EditPeriodPage({ params }) {
  const { id } = await params;
  const period = await getPeriodDetail(id);

  if (!period) {
    notFound();
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.heading}>Edit Scholarship Period</h1>
          <p className={styles.subtext}>
            {period.semester} {period.school_year}
          </p>
        </div>
      </div>
      <PeriodForm period={period} />
    </div>
  );
}
