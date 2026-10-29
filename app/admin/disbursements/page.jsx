import DisbursementPeriodsListView from "./components/DisbursementPeriodsListView";
import { getDisbursementPeriodsList } from "./services/adminDisbursementsService";

export const metadata = {
  title: "Disbursements — SKolar Admin",
};

// Reads live approved/paid counts per period, so this route can't be served
// from a static shell.
export const instant = false;

export default async function AdminDisbursementsPage() {
  const periods = await getDisbursementPeriodsList();
  return <DisbursementPeriodsListView periods={periods} />;
}
