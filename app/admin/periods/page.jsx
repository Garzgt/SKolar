import PeriodsListView from "./components/PeriodsListView";
import { getPeriodsList } from "./services/adminPeriodsService";

export const metadata = {
  title: "Scholarship Periods — SKolar Admin",
};

// Reads live application counts to compute each period's status, so this
// route can't be served from a static shell.
export const instant = false;

export default async function AdminPeriodsPage() {
  const periods = await getPeriodsList();
  return <PeriodsListView periods={periods} />;
}
