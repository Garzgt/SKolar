"use server";

import { createAdminClient } from "@/shared/lib/supabase/admin";
import {
  verifyCode,
  consumeCode,
  resendVerificationCode as resendCode,
} from "@/shared/services/verificationCodeService";

export async function verifyEmailCode({ email, token }) {
  const result = await verifyCode({ email, code: token, purpose: "signup" });
  if (result.error) {
    return { error: result.error };
  }

  const adminClient = createAdminClient();
  const { error: confirmError } = await adminClient.auth.admin.updateUserById(result.userId, {
    email_confirm: true,
  });

  if (confirmError) {
    return { error: "Something went wrong verifying your account. Please try again." };
  }

  await consumeCode(result.codeRowId);
  return { error: null };
}

export async function resendVerificationCode({ email }) {
  return resendCode({ email, purpose: "signup" });
}
