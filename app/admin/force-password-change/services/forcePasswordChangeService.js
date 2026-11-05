"use server";

import { createClient } from "@/shared/lib/supabase/server";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { changePassword } from "@/shared/services/accountService";

// Order matters: change the real Auth password FIRST, and only clear
// must_change_password once that succeeds. Clearing the flag first (or on
// a failed password update) would leave the account "marked safe" while
// still protected only by the temporary password that was emailed out.
export async function completeForcedPasswordChange(values) {
  const result = await changePassword(values);
  if (result.error) return result;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: null };

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", user.id);

  if (error) {
    // The password itself already changed successfully - if this redirect
    // loop happens again, the user can simply resubmit using their new
    // password as "current password".
    console.error("[forcePasswordChangeService] Failed to clear must_change_password flag:", error);
  }

  return { error: null };
}
