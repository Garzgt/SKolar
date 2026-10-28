import { notFound } from "next/navigation";
import ApplicationDetailView from "./components/ApplicationDetailView";
import { getApplicationDetail } from "../services/adminApplicationsService";

export const metadata = {
  title: "Review Application — SKolar Admin",
};

// Reads the logged-in admin's session and live application data, so this
// route can't be served from a static shell.
export const instant = false;

export default async function ApplicationDetailPage({ params }) {
  const { id } = await params;
  const { application, documents } = await getApplicationDetail(id);

  if (!application) {
    notFound();
  }

  return <ApplicationDetailView application={application} documents={documents} />;
}
