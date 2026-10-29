"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { getRequiredDocumentTypes, calculateAge } from "@/shared/lib/constants";
import { buildApplicationSchema } from "./applicationSchema";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function getOpenPeriod(supabase) {
  const { data: periods } = await supabase
    .from("application_periods")
    .select("*")
    .order("open_date", { ascending: false });

  const today = todayIso();
  return (periods ?? []).find((p) => p.open_date <= today && today <= p.close_date) ?? null;
}

// Renewal periods are only open to students who were approved as a scholar
// in some earlier period - everyone else is directed back to wait for the
// next "New Applicants" round.
async function hasPriorApproval(supabase, userId) {
  const { data } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "approved")
    .limit(1);
  return Boolean(data?.length);
}

export async function getApplicationFormData() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const period = await getOpenPeriod(supabase);

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "first_name, middle_name, last_name, birthdate, sex, address, contact_no, guardian_name, guardian_contact"
    )
    .eq("id", user.id)
    .single();

  let application = null;
  let slotsLeft = null;
  let documentsSubmitted = null;
  let requiredDocsTotal = null;
  let eligible = true;

  if (period) {
    const priorApproval = await hasPriorApproval(supabase, user.id);
    if (period.type === "renewal") {
      eligible = priorApproval;
    } else if (period.type === "new") {
      // A "New Applicants" period is for people who've never been approved
      // before - an existing scholar re-applying here (instead of waiting
      // for a Renewal round) would double up on the slot count and skip
      // the renewal-specific review path.
      eligible = !priorApproval;
    }

    // Computed whether or not this scholar is eligible for the round - an
    // approved scholar blocked from a New-only period, or a first-timer
    // blocked from a Renewal-only one, still sees what's actually open
    // (deadline, stipend, slots) via the sidebar, instead of a dead end.
    //
    // A non-admin scholar's own session can only see their own rows under
    // RLS, so counting approved slots needs the service-role client -
    // otherwise everyone but the Super Admin would see a count of (at most)
    // 1, undercounting every other approved scholar.
    const admin = createAdminClient();
    const { count: approvedCount } = await admin
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("period_id", period.id)
      .eq("status", "approved");
    slotsLeft = Math.max(period.slots - (approvedCount ?? 0), 0);

    if (eligible) {
      const { data } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id)
        .eq("period_id", period.id)
        .maybeSingle();
      application = data;

      const requiredTypes = getRequiredDocumentTypes({
        age: calculateAge(profile?.birthdate),
        requireGwa: period.require_gwa,
      });
      requiredDocsTotal = requiredTypes.length;

      if (application) {
        const requiredKeys = new Set(requiredTypes.map((t) => t.key));
        const { data: docRows } = await supabase
          .from("documents")
          .select("doc_type")
          .eq("application_id", application.id);
        documentsSubmitted = (docRows ?? []).filter((d) => requiredKeys.has(d.doc_type)).length;
      }
    }
  }

  return { period, profile, application, slotsLeft, documentsSubmitted, requiredDocsTotal, eligible };
}

export async function submitApplication(values) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const period = await getOpenPeriod(supabase);
  if (!period) {
    return { error: "Applications are not currently open." };
  }

  if (period.type === "renewal" && !(await hasPriorApproval(supabase, user.id))) {
    return { error: "This round is only open to renewing scholars." };
  }

  if (period.type === "new" && (await hasPriorApproval(supabase, user.id))) {
    return { error: "This round is only open to new applicants. Watch for the next renewal round." };
  }

  const { data: existing } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", user.id)
    .eq("period_id", period.id)
    .maybeSingle();

  if (existing) {
    return { error: "You've already submitted an application for this period." };
  }

  const schema = buildApplicationSchema(period.require_gwa);
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return { error: "Please fix the errors in the form." };
  }
  const data = parsed.data;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      first_name: data.firstName,
      middle_name: data.middleName || null,
      last_name: data.lastName,
      birthdate: data.birthdate,
      sex: data.sex,
      address: data.address,
      contact_no: data.contactNo,
      guardian_name: data.guardianName,
      guardian_contact: data.guardianContact,
    })
    .eq("id", user.id);

  if (profileError) {
    return { error: "Something went wrong saving your profile. Please try again." };
  }

  const { error: appError } = await supabase.from("applications").insert({
    user_id: user.id,
    period_id: period.id,
    school: data.school,
    course: data.course,
    year_level: data.yearLevel,
    gwa: period.require_gwa ? Number(data.gwa) : null,
    ewallet_type: data.ewalletType,
    ewallet_name: data.ewalletName,
    ewallet_number: data.ewalletNumber,
    status: "pending_review",
    submitted_at: new Date().toISOString(),
  });

  if (appError) {
    // 23505 = unique_violation - the database-level backstop for the
    // check-then-insert race above (e.g. a double-click or a second open
    // tab submitting at the same moment).
    if (appError.code === "23505") {
      return { error: "You've already submitted an application for this period." };
    }
    console.error("[applicationService] Failed to insert application:", appError);
    return { error: "Something went wrong submitting your application. Please try again." };
  }

  return { error: null };
}
