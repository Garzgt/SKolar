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

export async function createPeriod(input) {
  const supabase = await createClient();
  const { error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const parsed = periodSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  const { data, error } = await supabase
    .from("application_periods")
    .insert(mapToRow(parsed.data))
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

  const { error } = await supabase
    .from("application_periods")
    .update(mapToRow(parsed.data))
    .eq("id", id);

  if (error) {
    console.error("[adminPeriodsService] Failed to update period:", error);
    return { error: "Something went wrong updating the period. Please try again." };
  }

  return { error: null };
}
