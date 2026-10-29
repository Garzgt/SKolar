import { notFound } from "next/navigation";
import DisbursementPeriodHeader from "./components/DisbursementPeriodHeader";
import PeriodScholarsList from "./components/PeriodScholarsList";
import { getDisbursementsForPeriod } from "../services/adminDisbursementsService";

export const metadata = {
  title: "Disbursements — SKolar Admin",
};

// Reconciles any in-flight payout's live status with Xendit on every load,
// so this route can't be served from a static shell.
export const instant = false;

export default async function DisbursementPeriodPage({ params }) {
  const { periodId } = await params;
  const { period, applications } = await getDisbursementsForPeriod(periodId);

  if (!period) {
    notFound();
  }

  return (
    <div>
      <DisbursementPeriodHeader period={period} />
      <PeriodScholarsList applications={applications} stipendAmount={period.stipend_amount} />
    </div>
  );
}
