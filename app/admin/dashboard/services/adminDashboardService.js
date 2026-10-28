import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";

const TRACKED_STATUSES = ["pending_review", "needs_reupload", "for_interview", "approved", "rejected"];

export async function getAdminDashboardData() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", user.id)
    .single();

  const { data: periods } = await supabase
    .from("application_periods")
    .select("*")
    .order("open_date", { ascending: false })
    .limit(1);
  const period = periods?.[0] ?? null;

  const statusCounts = Object.fromEntries(TRACKED_STATUSES.map((s) => [s, 0]));
  let recentApplications = [];
  let totalApplications = 0;

  if (period) {
    const { data: apps } = await supabase
      .from("applications")
      .select("id, status, school, submitted_at, profiles(first_name, last_name)")
      .eq("period_id", period.id)
      .order("submitted_at", { ascending: false });

    totalApplications = apps?.length ?? 0;
    for (const app of apps ?? []) {
      if (statusCounts[app.status] !== undefined) statusCounts[app.status] += 1;
    }
    recentApplications = (apps ?? []).slice(0, 5);
  }

  return { profile, period, statusCounts, recentApplications, totalApplications };
}
