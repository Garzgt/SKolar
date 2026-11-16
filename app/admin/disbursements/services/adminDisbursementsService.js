"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { notifyUser, notifyStipendDisbursed } from "@/shared/services/notificationService";
import { createPayout, getPayout, isSimulationMode } from "@/shared/services/payoutService";
import { requireRole, ROLE } from "@/shared/lib/auth";
import { PERIOD_STATUS } from "@/shared/lib/constants";

const SIGNED_URL_TTL_SECONDS = 60 * 60;

function applicantName(profile) {
  if (!profile) return "Unknown applicant";
  return [profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Unknown applicant";
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function computePeriodStatus(period, approvedCount) {
  const today = todayIso();
  if (today < period.open_date) return PERIOD_STATUS.UPCOMING;
  if (today > period.close_date) return PERIOD_STATUS.CLOSED;
  if (Math.max(period.slots - approvedCount, 0) <= 0) return PERIOD_STATUS.SLOTS_FULL;
  return PERIOD_STATUS.OPEN;
}

async function reconcilePending(disbursement) {
  if (disbursement.status !== "pending") return disbursement;
  // A real Xendit poll genuinely can't resolve a row with no reference to
  // poll - but in simulation mode there's nothing to wait on at all, so a
  // row stuck at "pending" with no reference (e.g. left over from before
  // simulation mode was turned on) would otherwise sit there forever
  // instead of ever resolving.
  if (!disbursement.xendit_reference && !isSimulationMode) return disbursement;

  try {
    const result = await getPayout(disbursement.xendit_reference);
    if (result.status === disbursement.status) return disbursement;

    const admin = createAdminClient();
    const payload = {
      status: result.status,
      failure_reason: result.status === "failed" ? result.failureReason : null,
      released_at: result.status === "success" ? new Date().toISOString() : null,
    };
    if (!disbursement.xendit_reference && isSimulationMode) {
      payload.xendit_reference = `mock_reconciled_${disbursement.id}`;
    }

    // Conditioned on status still being "pending" at the moment of the
    // write (not just the check above, which only looked at a snapshot
    // read) and confirmed via .select() that a row actually changed - the
    // same "only one caller can win" guarantee disburseApplication()'s
    // reservation insert relies on, applied here to the update side.
    // Without it, two near-simultaneous callers resolving the same pending
    // disbursement (two open admin tabs, or this reconciliation racing the
    // Xendit webhook once that's deployed) could each see "still pending",
    // each write the same result, and each notify the scholar - a real
    // duplicate in-app notification + duplicate email, not just a harmless
    // duplicate write.
    const { data: claimed } = await admin
      .from("disbursements")
      .update(payload)
      .eq("id", disbursement.id)
      .eq("status", "pending")
      .select("id");

    if (!claimed?.length) {
      // Someone else already resolved this row first - don't notify again.
      return { ...disbursement, ...payload };
    }

    if (result.status === "success" || result.status === "failed") {
      const { data: app } = await admin
        .from("applications")
        .select("user_id")
        .eq("id", disbursement.application_id)
        .single();
      if (app?.user_id) {
        if (result.status === "success") {
          await notifyStipendDisbursed(app.user_id, { amount: disbursement.amount });
        } else {
          await notifyUser(app.user_id, {
            title: "Disbursement Failed",
            message: "We couldn't send your stipend. The SK office will follow up with you.",
          });
        }
      }
    }

    return { ...disbursement, ...payload };
  } catch (err) {
    console.error("[adminDisbursementsService] Failed to reconcile payout status:", err);
    return disbursement;
  }
}

export async function getDisbursementPeriodsList() {
  await connection();
  const supabase = await createClient();

  const { data: periods } = await supabase
    .from("application_periods")
    .select("*")
    .order("open_date", { ascending: false });

  if (!periods?.length) return [];

  return Promise.all(
    periods.map(async (period) => {
      const { data: approvedApps } = await supabase
        .from("applications")
        .select("id")
        .eq("period_id", period.id)
        .eq("status", "approved");

      const appIds = (approvedApps ?? []).map((a) => a.id);
      let disbursedTotal = 0;
      let disbursedCount = 0;

      if (appIds.length) {
        const { data: successDisbursements } = await supabase
          .from("disbursements")
          .select("application_id, amount")
          .in("application_id", appIds)
          .eq("status", "success");
        disbursedTotal = (successDisbursements ?? []).reduce((sum, d) => sum + Number(d.amount), 0);
        disbursedCount = new Set((successDisbursements ?? []).map((d) => d.application_id)).size;
      }

      return {
        ...period,
        approvedCount: appIds.length,
        disbursedCount,
        disbursedTotal,
        budgetLeft: Number(period.budget) - disbursedTotal,
        status: computePeriodStatus(period, appIds.length),
      };
    })
  );
}

export async function getDisbursementsForPeriod(periodId) {
  await connection();
  const supabase = await createClient();

  const { data: period } = await supabase
    .from("application_periods")
    .select("*")
    .eq("id", periodId)
    .maybeSingle();

  if (!period) return { period: null, applications: [] };

  const { data: applications } = await supabase
    .from("applications")
    .select(
      "id, ewallet_type, ewallet_name, ewallet_number, decided_at, profiles(first_name, last_name, address)"
    )
    .eq("period_id", periodId)
    .eq("status", "approved")
    .order("decided_at", { ascending: false });

  let reconciledApps = [];
  let disbursedTotal = 0;

  if (applications?.length) {
    const appIds = applications.map((a) => a.id);
    const { data: disbursements } = await supabase
      .from("disbursements")
      .select("*")
      .in("application_id", appIds)
      .order("created_at", { ascending: false });

    const latestByApplication = new Map();
    for (const d of disbursements ?? []) {
      if (!latestByApplication.has(d.application_id)) {
        latestByApplication.set(d.application_id, d);
      }
    }

    const { data: qrDocs } = await supabase
      .from("documents")
      .select("application_id, file_path")
      .in("application_id", appIds)
      .eq("doc_type", "ewallet_qr");

    const qrUrlByApplication = new Map();
    await Promise.all(
      (qrDocs ?? []).map(async (doc) => {
        const { data: signed } = await supabase.storage
          .from("documents")
          .createSignedUrl(doc.file_path, SIGNED_URL_TTL_SECONDS);
        if (signed?.signedUrl) qrUrlByApplication.set(doc.application_id, signed.signedUrl);
      })
    );

    reconciledApps = await Promise.all(
      applications.map(async (app) => {
        const latest = latestByApplication.get(app.id);
        const disbursement = latest ? await reconcilePending(latest) : null;
        return { ...app, disbursement, qrUrl: qrUrlByApplication.get(app.id) ?? null };
      })
    );

    disbursedTotal = reconciledApps.reduce(
      (sum, a) => sum + (a.disbursement?.status === "success" ? Number(a.disbursement.amount) : 0),
      0
    );
  }

  const approvedCount = applications?.length ?? 0;

  return {
    period: {
      ...period,
      approvedCount,
      disbursedTotal,
      budgetLeft: Number(period.budget) - disbursedTotal,
      status: computePeriodStatus(period, approvedCount),
    },
    applications: reconciledApps,
  };
}

export async function disburseApplication({ applicationId, amount }) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { error: "You don't have permission to do this." };

  if (!(Number(amount) > 0)) {
    return { error: "Enter a valid amount." };
  }

  const { data: application } = await supabase
    .from("applications")
    .select(
      "id, period_id, status, ewallet_type, ewallet_name, ewallet_number, user_id, profiles(first_name, last_name, address)"
    )
    .eq("id", applicationId)
    .single();

  if (!application || application.status !== "approved") {
    return { error: "This application isn't approved." };
  }

  const { data: period } = await supabase
    .from("application_periods")
    .select("budget")
    .eq("id", application.period_id)
    .maybeSingle();

  if (period) {
    const { data: periodApps } = await supabase
      .from("applications")
      .select("id")
      .eq("period_id", application.period_id)
      .eq("status", "approved");
    const periodAppIds = (periodApps ?? []).map((a) => a.id);

    let disbursedTotal = 0;
    if (periodAppIds.length) {
      const { data: successDisbursements } = await supabase
        .from("disbursements")
        .select("amount")
        .in("application_id", periodAppIds)
        .eq("status", "success");
      disbursedTotal = (successDisbursements ?? []).reduce((sum, d) => sum + Number(d.amount), 0);
    }

    if (disbursedTotal + Number(amount) > Number(period.budget)) {
      const budgetLeft = Math.max(Number(period.budget) - disbursedTotal, 0);
      return {
        error: `This would exceed the period's budget. ₱${budgetLeft.toLocaleString("en-PH")} remaining.`,
      };
    }
  }

  // Reserve the disbursement BEFORE calling Xendit, not after. The partial
  // unique index on disbursements(application_id) where status in
  // ('pending','success') makes this insert itself the race-proof check -
  // two near-simultaneous clicks can no longer both pass a SELECT check and
  // both reach Xendit before either has written a row; only one insert can
  // ever win.
  const { data: reserved, error: reserveError } = await supabase
    .from("disbursements")
    .insert({ application_id: applicationId, amount: Number(amount), status: "pending", released_by: user.id })
    .select("id")
    .single();

  if (reserveError) {
    if (reserveError.code === "23505") {
      return { error: "A disbursement for this scholar is already in progress or completed." };
    }
    console.error("[adminDisbursementsService] Failed to reserve disbursement:", reserveError);
    return { error: "Something went wrong. Please try again." };
  }

  const referenceId = `skolar-${applicationId}-${Date.now()}`;

  let payout;
  try {
    payout = await createPayout({
      referenceId,
      amount: Number(amount),
      givenName: application.profiles?.first_name,
      surname: application.profiles?.last_name,
      streetAddress: application.profiles?.address,
      ewalletType: application.ewallet_type,
      accountHolderName: application.ewallet_name,
      accountNumber: application.ewallet_number,
      description: `SKolar stipend - ${applicantName(application.profiles)}`,
    });
  } catch (err) {
    console.error("[adminDisbursementsService] Xendit payout failed:", err);
    // Release the reservation so a retry isn't permanently blocked by the
    // unique index - "failed" falls outside it, same as before this change.
    await supabase
      .from("disbursements")
      .update({ status: "failed", failure_reason: err.message || "Xendit rejected the payout." })
      .eq("id", reserved.id);
    return { error: err.message || "Xendit rejected the payout. Please try again." };
  }

  const { error: updateError } = await supabase
    .from("disbursements")
    .update({
      xendit_reference: payout.payoutId,
      status: payout.status,
      released_at: payout.status === "success" ? new Date().toISOString() : null,
    })
    .eq("id", reserved.id);

  if (updateError) {
    console.error("[adminDisbursementsService] Failed to update disbursement record:", updateError);
    return { error: "The payout was sent, but saving the record failed. Please refresh and check status." };
  }

  if (payout.status === "success") {
    await notifyStipendDisbursed(application.user_id, { amount: Number(amount) });
  } else {
    await notifyUser(application.user_id, {
      title: "Disbursement Initiated",
      message: `Your stipend of ₱${Number(amount).toLocaleString("en-PH")} is being processed and will arrive shortly.`,
    });
  }

  return { error: null };
}
