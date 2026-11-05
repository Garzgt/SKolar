"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";

export async function getMyPayments() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: applications } = await supabase
    .from("applications")
    .select("id, decided_at, application_periods(school_year, semester, stipend_amount)")
    .eq("user_id", user.id)
    .eq("status", "approved")
    .order("decided_at", { ascending: false });

  if (!applications?.length) return [];

  const appIds = applications.map((a) => a.id);
  const { data: disbursements } = await supabase
    .from("disbursements")
    .select("id, application_id, amount, status, released_at, created_at")
    .in("application_id", appIds)
    .order("created_at", { ascending: false });

  const latestByApplication = new Map();
  for (const d of disbursements ?? []) {
    if (!latestByApplication.has(d.application_id)) {
      latestByApplication.set(d.application_id, d);
    }
  }

  return applications.map((app) => ({ ...app, disbursement: latestByApplication.get(app.id) ?? null }));
}
