import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import DashboardPlaceholder from "@/shared/components/DashboardPlaceholder";

// Reads the logged-in user's session via cookies, so this route can't be
// served from a static shell.
export const instant = false;

export default async function AdminDashboardPage() {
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

  return <DashboardPlaceholder roleLabel="Super Admin" name={profile?.first_name ?? "Chairman"} />;
}
