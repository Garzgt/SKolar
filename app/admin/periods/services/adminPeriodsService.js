"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { PERIOD_STATUS } from "@/shared/lib/constants";
import { periodSchema } from "./periodSchema";

async function requireAdmin(supabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "super_admin") {
    return { error: "You don't have permission to do this." };
  }

  return { user };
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

export async function getPeriodsList() {
  await connection();
  const supabase = await createClient();

  const { data: periods } = await supabase
    .from("application_periods")
    .select("*")
    .order("open_date", { ascending: false });

  if (!periods?.length) return [];

  return Promise.all(
    periods.map(async (period) => {
      const { count: approvedCount } = await supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .eq("period_id", period.id)
        .eq("status", "approved");

      const { count: totalApplications } = await supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .eq("period_id", period.id);

      return {
        ...period,
        approvedCount: approvedCount ?? 0,
        totalApplications: totalApplications ?? 0,
        status: computePeriodStatus(period, approvedCount ?? 0),
      };
    })
  );
}

export async function getPeriodDetail(id) {
  await connection();
  const supabase = await createClient();
  const { data: period } = await supabase
    .from("application_periods")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!period) return null;

  const { count: approvedCount } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("period_id", period.id)
    .eq("status", "approved");

  const { count: totalApplications } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("period_id", period.id);

  return {
    ...period,
    approvedCount: approvedCount ?? 0,
    totalApplications: totalApplications ?? 0,
    status: computePeriodStatus(period, approvedCount ?? 0),
  };
}

function mapToRow(input) {
  return {
    school_year: input.schoolYear.trim(),
    semester: input.semester.trim(),
    type: input.type,
    open_date: input.openDate,
    close_date: input.closeDate,
    slots: Number(input.slots),
    stipend_amount: Number(input.stipendAmount),
    budget: Number(input.budget),
    require_gwa: input.requireGwa,
    min_gwa: input.requireGwa ? Number(input.minGwa) : null,
  };
}

// The dashboard, Applications list, and every stats query in this app
// assume exactly one period is ever open at a time - nothing actually
// enforced that. If two periods' date ranges overlapped (even by
// accident), the dashboard's counts would only reflect whichever period
// opened most recently, silently hiding pending work in the other one.
async function hasOverlappingPeriod(supabase, { openDate, closeDate, excludeId }) {
  let query = supabase
    .from("application_periods")
    .select("id")
    .lte("open_date", closeDate)
    .gte("close_date", openDate);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data } = await query.limit(1);
  return Boolean(data?.length);
}

export async function createPeriod(input) {
  const supabase = await createClient();
  const { error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const parsed = periodSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  const row = mapToRow(parsed.data);
  if (await hasOverlappingPeriod(supabase, { openDate: row.open_date, closeDate: row.close_date })) {
    return {
      error: "These dates overlap with an existing period. Only one period can be open at a time.",
    };
  }

  const { data, error } = await supabase
    .from("application_periods")
    .insert(row)
    .select("id")
    .single();

  if (error) {
    console.error("[adminPeriodsService] Failed to create period:", error);
    return { error: "Something went wrong creating the period. Please try again." };
  }

  return { error: null, id: data.id };
}

export async function updatePeriod(id, input) {
  const supabase = await createClient();
  const { error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const parsed = periodSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  const row = mapToRow(parsed.data);
  if (
    await hasOverlappingPeriod(supabase, { openDate: row.open_date, closeDate: row.close_date, excludeId: id })
  ) {
    return {
      error: "These dates overlap with an existing period. Only one period can be open at a time.",
    };
  }

  const { error } = await supabase
    .from("application_periods")
    .update(row)
    .eq("id", id);

  if (error) {
    console.error("[adminPeriodsService] Failed to update period:", error);
    return { error: "Something went wrong updating the period. Please try again." };
  }

  return { error: null };
}
