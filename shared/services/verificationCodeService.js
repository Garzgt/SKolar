import "server-only";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { sendEmail } from "./emailService";
import { confirmSignupEmail } from "./emailTemplates";

const CODE_TTL_MINUTES = 15;

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function storeAndSendCode({ userId, email }) {
  const adminClient = createAdminClient();
  const code = generateSixDigitCode();
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000).toISOString();

  // Only one active code per email at a time.
  await adminClient.from("email_verification_codes").delete().eq("email", email);

  const { error: insertError } = await adminClient
    .from("email_verification_codes")
    .insert({ user_id: userId, email, code, expires_at: expiresAt });

  if (insertError) {
    return { error: "Something went wrong sending your verification code. Please try again." };
  }

  const { subject, html } = confirmSignupEmail({ code });

  try {
    await sendEmail({ to: email, subject, html });
  } catch (sendError) {
    // Logged so the actual Brevo rejection reason is visible in the server
    // console — the user-facing message intentionally stays generic.
    console.error("[verificationCodeService] Brevo send failed:", sendError);
    return {
      error: "We couldn't send the verification email. Please try again in a moment.",
    };
  }

  return { error: null };
}

export async function sendVerificationCodeForNewUser({ userId, email }) {
  return storeAndSendCode({ userId, email });
}

// Used by the explicit "Resend code" button — always sends a fresh code.
// The verify-email page enforces its own cooldown between clicks, which is
// the anti-spam protection for this path.
export async function resendVerificationCode({ email }) {
  const adminClient = createAdminClient();
  const { data: existing } = await adminClient
    .from("email_verification_codes")
    .select("user_id")
    .eq("email", email)
    .maybeSingle();

  if (!existing) {
    return { error: "We couldn't find a pending registration for this email." };
  }

  return storeAndSendCode({ userId: existing.user_id, email });
}

// Used when someone re-submits the register form for an email that already
// has a pending (unverified) registration — e.g. they hit the back button.
// Unlike resendVerificationCode, this has no cooldown protecting it, so it
// only sends a fresh code once the existing one has actually expired —
// otherwise repeated accidental re-submits would spam new emails.
export async function recoverPendingRegistration({ email }) {
  const adminClient = createAdminClient();
  const { data: existing } = await adminClient
    .from("email_verification_codes")
    .select("user_id, expires_at")
    .eq("email", email)
    .maybeSingle();

  if (!existing) {
    return { error: "We couldn't find a pending registration for this email." };
  }

  if (new Date(existing.expires_at) > new Date()) {
    return { error: null };
  }

  return storeAndSendCode({ userId: existing.user_id, email });
}

export async function verifyCode({ email, code }) {
  const adminClient = createAdminClient();

  const { data: row } = await adminClient
    .from("email_verification_codes")
    .select("id, user_id, expires_at")
    .eq("email", email)
    .eq("code", code)
    .maybeSingle();

  if (!row) {
    return { error: "That code is incorrect. Please try again." };
  }

  if (new Date(row.expires_at) < new Date()) {
    return { error: "That code has expired. Request a new one below." };
  }

  const { error: confirmError } = await adminClient.auth.admin.updateUserById(row.user_id, {
    email_confirm: true,
  });

  if (confirmError) {
    return { error: "Something went wrong verifying your account. Please try again." };
  }

  await adminClient.from("email_verification_codes").delete().eq("id", row.id);

  return { error: null };
}
