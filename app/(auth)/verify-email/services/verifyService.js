"use server";

import { verifyCode, resendVerificationCode } from "@/shared/services/verificationCodeService";

export async function verifyEmailCode({ email, token }) {
  return verifyCode({ email, code: token });
}

export { resendVerificationCode };
