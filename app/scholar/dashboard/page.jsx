import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import WelcomeHeader from "./components/WelcomeHeader";
import ScholarSummaryCards from "./components/ScholarSummaryCards";
import LatestAnnouncement from "./components/LatestAnnouncement";
import { getScholarDashboardData } from "./services/scholarDashboardService";

export const metadata = {
  title: "Dashboard — SKolar",
};

// Reads the logged-in user's session via cookies, so this route can't be
// served from a static shell.
export const instant = false;

export default async function ScholarDashboardPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", user.id)
    .single();

  const { application, disbursement, latestAnnouncement } = await getScholarDashboardData();

  return (
    <>
      <WelcomeHeader name={profile?.first_name} />
      <ScholarSummaryCards application={application} disbursement={disbursement} />
      <LatestAnnouncement announcement={latestAnnouncement} />
    </>
  );
}
