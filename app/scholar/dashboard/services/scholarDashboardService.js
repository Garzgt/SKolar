import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";

export async function getScholarDashboardData() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: application } = await supabase
    .from("applications")
    .select(
      "id, status, interview_at, remarks, period_id, application_periods(school_year, semester, stipend_amount)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let disbursement = null;
  if (application) {
    const { data } = await supabase
      .from("disbursements")
      .select("status, amount, released_at")
      .eq("application_id", application.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    disbursement = data;
  }

  const { data: announcements } = await supabase
    .from("announcements")
    .select("id, title, body, published_at")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(1);

  return {
    application,
    disbursement,
    latestAnnouncement: announcements?.[0] ?? null,
  };
}
