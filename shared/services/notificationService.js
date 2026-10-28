import "server-only";
import { createAdminClient } from "@/shared/lib/supabase/admin";

// Notifications are written with the service-role client on purpose: the
// `notifications` table intentionally has no INSERT policy for the
// "authenticated" Postgres role (which applicants and the Super Admin both
// share), so this is the only way a notification can ever be created.
export async function notifyUser(userId, { title, message }) {
  if (!userId) return;

  const admin = createAdminClient();
  const { error } = await admin.from("notifications").insert({ user_id: userId, title, message });

  if (error) {
    console.error("[notificationService] Failed to create notification:", error);
  }
}
