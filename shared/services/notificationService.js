import "server-only";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { sendEmail } from "@/shared/services/emailService";
import { stipendDisbursedEmail } from "@/shared/services/emailTemplates";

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

// Stipend disbursement is the one event scholars asked to also hear about by
// email (not just the in-app bell) since it can resolve minutes after the
// admin's click, while they're not necessarily on the site. Centralized here
// so all three places a payout can resolve to "success" (the immediate
// response, the admin list's reconciliation poll, and the Xendit webhook)
// send the exact same notification + email instead of repeating it.
export async function notifyStipendDisbursed(userId, { amount }) {
  if (!userId) return;

  const admin = createAdminClient();
  const title = "Stipend Disbursed";
  const message = `Your stipend of ₱${Number(amount).toLocaleString("en-PH")} has been sent to your e-wallet.`;

  await notifyUser(userId, { title, message });

  const [{ data: profile }, { data: authUser }] = await Promise.all([
    admin.from("profiles").select("first_name").eq("id", userId).single(),
    admin.auth.admin.getUserById(userId),
  ]);

  const email = authUser?.user?.email;
  if (!email) return;

  try {
    const { subject, html } = stipendDisbursedEmail({ firstName: profile?.first_name, amount });
    await sendEmail({ to: email, subject, html });
  } catch (err) {
    console.error("[notificationService] Failed to send stipend email:", err);
  }
}
