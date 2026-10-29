import ApplicationForm from "./components/ApplicationForm";
import SubmittedApplicationView from "./components/SubmittedApplicationView";
import { getApplicationFormData } from "./services/applicationService";

export const metadata = {
  title: "My Application — SKolar",
};

// Reads the logged-in user's session and their in-progress application, so
// this route can't be served from a static shell.
export const instant = false;

export default async function ApplicationPage() {
  const { period, profile, application, slotsLeft, documentsSubmitted, requiredDocsTotal, eligible } =
    await getApplicationFormData();

  if (period && eligible && application) {
    return (
      <SubmittedApplicationView
        application={application}
        period={period}
        slotsLeft={slotsLeft}
        documentsSubmitted={documentsSubmitted}
        requiredDocsTotal={requiredDocsTotal}
      />
    );
  }

  return <ApplicationForm period={period} profile={profile} slotsLeft={slotsLeft} eligible={eligible} />;
}
