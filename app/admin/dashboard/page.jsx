import AdminWelcomeHeader from "./components/AdminWelcomeHeader";
import AdminStatCards from "./components/AdminStatCards";
import RecentApplicationsList from "./components/RecentApplicationsList";
import { getAdminDashboardData } from "./services/adminDashboardService";

export const metadata = {
  title: "Admin Dashboard — SKolar",
};

// Reads the logged-in admin's session and live application stats, so this
// route can't be served from a static shell.
export const instant = false;

export default async function AdminDashboardPage() {
  const { profile, period, statusCounts, recentApplications } = await getAdminDashboardData();

  return (
    <div>
      <AdminWelcomeHeader name={profile?.first_name} period={period} />
      <AdminStatCards statusCounts={statusCounts} />
      <RecentApplicationsList applications={recentApplications} />
    </div>
  );
}
