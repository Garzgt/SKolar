import PaymentsView from "./components/PaymentsView";
import { getMyPayments } from "./services/paymentsService";

export const metadata = {
  title: "Payments — SKolar",
};

// Reads the logged-in scholar's live payment status, so this route can't be
// served from a static shell.
export const instant = false;

export default async function ScholarPaymentsPage() {
  const applications = await getMyPayments();
  return <PaymentsView applications={applications} />;
}
