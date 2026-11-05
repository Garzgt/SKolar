import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { requireRole, ROLE } from "@/shared/lib/auth";

const PAGE_SIZE = 50;

function startOfTodayIso() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function sevenDaysAgoIso() {
  return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
}

export async function getAuditLogActors() {
  await connection();
  const supabase = await createClient();
  const { error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return [];

  const { data } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, role")
    .in("role", [ROLE.CHAIRMAN, ROLE.KAGAWAD])
    .order("first_name", { ascending: true });

  return data ?? [];
}

export async function getAuditLogStats() {
  await connection();
  const supabase = await createClient();
  const { error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { today: 0, thisWeek: 0, total: 0 };

  const [today, thisWeek, total] = await Promise.all([
    supabase.from("audit_logs").select("id", { count: "exact", head: true }).gte("created_at", startOfTodayIso()),
    supabase.from("audit_logs").select("id", { count: "exact", head: true }).gte("created_at", sevenDaysAgoIso()),
    supabase.from("audit_logs").select("id", { count: "exact", head: true }),
  ]);

  return {
    today: today.count ?? 0,
    thisWeek: thisWeek.count ?? 0,
    total: total.count ?? 0,
  };
}

export async function getAuditLogs({ actorId, page = 1 } = {}) {
  await connection();
  const supabase = await createClient();
  const { error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { entries: [], hasMore: false };

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("audit_logs")
    .select("id, actor_id, action, target_table, target_id, details, created_at, profiles(first_name, last_name, role)")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (actorId) {
    query = query.eq("actor_id", actorId);
  }

  const { data } = await query;

  return { entries: data ?? [], hasMore: (data?.length ?? 0) === PAGE_SIZE };
}
