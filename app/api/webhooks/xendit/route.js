import { createAdminClient } from "@/shared/lib/supabase/admin";
import { notifyUser, notifyStipendDisbursed } from "@/shared/services/notificationService";
import { mapPayoutStatus } from "@/shared/services/xenditService";

// Xendit can't reach this route until it's deployed behind a public URL
// (register it as the webhook URL in the Xendit Dashboard, and set
// XENDIT_WEBHOOK_TOKEN here to the verification token shown there). Locally,
// the admin Disbursements list reconciles pending payouts itself by polling
// Xendit directly, so this endpoint is a production-only safety net, not a
// requirement for the feature to work end to end.
export async function POST(request) {
  const expectedToken = process.env.XENDIT_WEBHOOK_TOKEN;
  const receivedToken = request.headers.get("x-callback-token");

  if (!expectedToken || receivedToken !== expectedToken) {
    return Response.json({ error: "Invalid callback token." }, { status: 401 });
  }

  const body = await request.json();
  const payout = body?.data ?? body;
  const payoutId = payout?.id || payout?.payout_id;
  const xenditStatus = payout?.status;

  if (!payoutId || !xenditStatus) {
    return Response.json({ error: "Malformed payload." }, { status: 400 });
  }

  const status = mapPayoutStatus(xenditStatus);
  if (status === "pending") {
    // Not a terminal state yet (e.g. ROUTING, REQUESTED) - nothing to record.
    return Response.json({ received: true });
  }

  const admin = createAdminClient();
  const { data: disbursement } = await admin
    .from("disbursements")
    .select("id, application_id, amount, status")
    .eq("xendit_reference", payoutId)
    .maybeSingle();

  if (!disbursement || disbursement.status !== "pending") {
    return Response.json({ received: true });
  }

  // .eq("status", "pending") here (not just the JS check above) plus
  // confirming a row actually changed is what makes this safe against the
  // admin Disbursements list's own reconciliation poll resolving the same
  // disbursement at nearly the same moment - whichever write loses this
  // race affects 0 rows and skips notifying, instead of both notifying.
  const { data: claimed } = await admin
    .from("disbursements")
    .update({
      status,
      failure_reason: status === "failed" ? payout?.failure_code || null : null,
      released_at: status === "success" ? new Date().toISOString() : null,
    })
    .eq("id", disbursement.id)
    .eq("status", "pending")
    .select("id");

  if (!claimed?.length) {
    return Response.json({ received: true });
  }

  const { data: application } = await admin
    .from("applications")
    .select("user_id")
    .eq("id", disbursement.application_id)
    .single();

  if (application?.user_id) {
    if (status === "success") {
      await notifyStipendDisbursed(application.user_id, { amount: disbursement.amount });
    } else {
      await notifyUser(application.user_id, {
        title: "Disbursement Failed",
        message: "We couldn't send your stipend. The SK office will follow up with you.",
      });
    }
  }

  return Response.json({ received: true });
}
