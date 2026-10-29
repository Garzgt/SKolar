"use server";

import { createAdminClient } from "@/shared/lib/supabase/admin";
import {
  sendPasswordResetCode,
  resendVerificationCode,
  verifyCode,
  consumeCode,
} from "@/shared/services/verificationCodeService";
import { requestCodeSchema, resetPasswordSchema } from "./forgotPasswordSchema";

// Supabase's REST API never exposes the auth schema directly (even to the
// service role), so looking a user up by email has to go through the Admin
// Auth API's listUsers instead of a normal table query. Fine at barangay
// scale — this is a low-frequency "forgot password" request, not a hot path.
async function findUserIdByEmail(adminClient, email) {
  // Paginated rather than a single perPage:1000 call, which would silently
  // stop finding real accounts once SKolar passes 1,000 registered users.
  // Capped at 20 pages (20,000 users) as a sane upper bound, not an
  // expected ceiling at barangay scale.
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return null;
    const match = data.users.find((u) => u.email === email);
    if (match) return match.id;
    if (data.users.length < 1000) return null;
  }
  return null;
}

export async function requestPasswordReset(values) {
  const parsed = requestCodeSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Enter a valid email address." };
  }

  const { email } = parsed.data;
  const adminClient = createAdminClient();
  const userId = await findUserIdByEmail(adminClient, email);

  // Deliberately the same response whether or not this email has an
  // account - this is a means-tested scholarship program, and telling the
  // difference would let anyone script a list of who's actually registered.
  if (!userId) {
    return { error: null };
  }

  const sendResult = await sendPasswordResetCode({ userId, email });
  if (sendResult.error) {
    console.error("[forgotPasswordService] Failed to send reset code:", sendResult.error);
    return { error: "Something went wrong. Please try again in a moment." };
  }

  return { error: null };
}

export async function resendResetCode({ email }) {
  return resendVerificationCode({ email, purpose: "reset" });
}

export async function resetPassword({ email, code, newPassword, confirmNewPassword }) {
  const parsed = resetPasswordSchema.safeParse({ code, newPassword, confirmNewPassword });
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message;
    return { error: firstError || "Please fix the errors in the form." };
  }

  const result = await verifyCode({ email, code: parsed.data.code, purpose: "reset" });
  if (result.error) {
    return { error: result.error };
  }

  const adminClient = createAdminClient();
  const { error: updateError } = await adminClient.auth.admin.updateUserById(result.userId, {
    password: parsed.data.newPassword,
  });

  if (updateError) {
    return { error: "Something went wrong resetting your password. Please try again." };
  }

  await consumeCode(result.codeRowId);
  return { error: null };
}
