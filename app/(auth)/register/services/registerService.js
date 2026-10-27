"use server";

import { createAdminClient } from "@/shared/lib/supabase/admin";
import {
  sendVerificationCodeForNewUser,
  recoverPendingRegistration,
} from "@/shared/services/verificationCodeService";
import { registerSchema } from "./registerSchema";

export async function registerApplicant(values) {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Please fix the errors in the form." };
  }

  const { firstName, middleName, lastName, email, password } = parsed.data;
  const adminClient = createAdminClient();

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: false,
    user_metadata: {
      first_name: firstName,
      middle_name: middleName || null,
      last_name: lastName,
    },
  });

  if (error) {
    const message = error.message?.toLowerCase() ?? "";

    if (message.includes("already") || message.includes("registered")) {
      // This email might belong to someone who registered but never
      // verified yet (e.g. they hit the back button and resubmitted the
      // form). "Log in instead" wouldn't actually work for them since
      // they're not verified, so just resend their code instead of
      // showing a dead-end error.
      const recoverResult = await recoverPendingRegistration({ email });
      if (!recoverResult.error) {
        return { error: null, emailSendFailed: false };
      }
      return { error: "An account with this email already exists. Try logging in instead." };
    }

    if (message.includes("password")) {
      return { error: "That password doesn't meet the minimum requirements." };
    }

    return { error: "Something went wrong creating your account. Please try again." };
  }

  const sendResult = await sendVerificationCodeForNewUser({ userId: data.user.id, email });
  if (sendResult.error) {
    // The account exists even though the email failed, so send the user to
    // verify-email (where "Resend code" actually lives) instead of
    // stranding them on this form — clicking "Create account" again here
    // would just fail with "already exists".
    return { error: null, emailSendFailed: true };
  }

  return { error: null };
}
