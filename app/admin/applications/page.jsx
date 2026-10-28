import ApplicationsListView from "./components/ApplicationsListView";
import { getApplicationsList } from "./services/adminApplicationsService";

export const metadata = {
  title: "Applications — SKolar Admin",
};

// Reads the logged-in admin's session and live application data, so this
// route can't be served from a static shell.
export const instant = false;

export default async function AdminApplicationsPage({ searchParams }) {
  const { status } = await searchParams;
  const applications = await getApplicationsList({ status });

  return <ApplicationsListView applications={applications} activeStatus={status ?? ""} />;
}
