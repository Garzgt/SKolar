import NotificationsView from "./components/NotificationsView";
import { getNotifications } from "./services/notificationsService";

export const metadata = {
  title: "Notifications — SKolar",
};

// Reads the logged-in user's notifications, so this route can't be served
// from a static shell.
export const instant = false;

export default async function NotificationsPage() {
  const { notifications, userId } = await getNotifications();

  return <NotificationsView notifications={notifications} userId={userId} />;
}
