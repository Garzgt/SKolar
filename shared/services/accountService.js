"use server";

import { createClient } from "@/shared/lib/supabase/server";
import { changePasswordSchema } from "@/shared/lib/passwordRules";

// Role-agnostic: operates purely on the caller's own session, so it's
// shared verbatim by the scholar Profile page, the Kagawad Profile page,
// Chairman Settings, and (as the first step of) the forced-first-login
// password-change page, instead of four copies that could drift apart.
export async function changePassword(values) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const parsed = changePasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  // Re-check the current password before allowing a change, so a logged-in
  // session left open on a shared device can't be used to lock the real
  // account owner out.
  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });
  if (reauthError) {
    return { error: "Your current password is incorrect." };
  }

  const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.newPassword });
  if (updateError) {
    console.error("[accountService] Failed to update password:", updateError);
    return { error: "Something went wrong changing your password. Please try again." };
  }

  return { error: null };
}
