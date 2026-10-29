import "server-only";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { sendEmail } from "./emailService";
import { confirmSignupEmail, resetPasswordEmail } from "./emailTemplates";

const CODE_TTL_MINUTES = 15;
// Matches the cooldown the "Resend code" buttons already show in the UI
// (VerifyNotice.jsx / ForgotPasswordForm.jsx) - that cooldown only lived in
// client-side React state, so reloading the page or resubmitting the
// original request form (not the resend button) bypassed it entirely. This
// enforces the same window server-side, for every path that sends a code.
const RESEND_COOLDOWN_SECONDS = 5 * 60;
const MAX_VERIFY_ATTEMPTS = 5;

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function buildEmailFor(purpose, code) {
  return purpose === "reset" ? resetPasswordEmail({ code }) : confirmSignupEmail({ code });
}

async function storeAndSendCode({ userId, email, purpose }) {
  const adminClient = createAdminClient();

  const { data: recent } = await adminClient
    .from("email_verification_codes")
    .select("created_at")
    .eq("email", email)
    .eq("purpose", purpose)
    .maybeSingle();

  if (recent) {
    const secondsSinceSent = (Date.now() - new Date(recent.created_at).getTime()) / 1000;
    if (secondsSinceSent < RESEND_COOLDOWN_SECONDS) {
      const minutesLeft = Math.ceil((RESEND_COOLDOWN_SECONDS - secondsSinceSent) / 60);
      return {
        error: `Please wait ${minutesLeft} more minute${minutesLeft === 1 ? "" : "s"} before requesting another code.`,
      };
    }
  }

  const code = generateSixDigitCode();
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000).toISOString();

  // Only one active code per email + purpose at a time.
  await adminClient
    .from("email_verification_codes")
    .delete()
    .eq("email", email)
    .eq("purpose", purpose);

  const { error: insertError } = await adminClient
    .from("email_verification_codes")
    .insert({ user_id: userId, email, code, purpose, expires_at: expiresAt });

  if (insertError) {
    return { error: "Something went wrong sending your verification code. Please try again." };
  }

  const { subject, html } = buildEmailFor(purpose, code);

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
  return storeAndSendCode({ userId, email, purpose: "signup" });
}

export async function sendPasswordResetCode({ userId, email }) {
  return storeAndSendCode({ userId, email, purpose: "reset" });
}

// Used by explicit "Resend code" buttons — always sends a fresh code. The
// page calling this enforces its own cooldown between clicks, which is the
// anti-spam protection for this path.
export async function resendVerificationCode({ email, purpose = "signup" }) {
  const adminClient = createAdminClient();
  const { data: existing } = await adminClient
    .from("email_verification_codes")
    .select("user_id")
    .eq("email", email)
    .eq("purpose", purpose)
    .maybeSingle();

  if (!existing) {
    return { error: "We couldn't find a pending request for this email." };
  }

  return storeAndSendCode({ userId: existing.user_id, email, purpose });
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
    .eq("purpose", "signup")
    .maybeSingle();

  if (!existing) {
    return { error: "We couldn't find a pending registration for this email." };
  }

  if (new Date(existing.expires_at) > new Date()) {
    return { error: null };
  }

  return storeAndSendCode({ userId: existing.user_id, email, purpose: "signup" });
}

// Validates a code without taking any action — the caller decides what to
// do on success (confirm a signup, allow a password reset, etc.) and must
// call consumeCode() once that action is actually completed.
export async function verifyCode({ email, code, purpose = "signup" }) {
  const adminClient = createAdminClient();

  // Looked up by email + purpose only (not the guessed code) so every wrong
  // guess against the real pending code can be counted, not just dropped as
  // "no match found".
  const { data: row } = await adminClient
    .from("email_verification_codes")
    .select("id, user_id, code, expires_at, attempts")
    .eq("email", email)
    .eq("purpose", purpose)
    .maybeSingle();

  if (!row) {
    return { error: "That code is incorrect. Please try again." };
  }

  if (new Date(row.expires_at) < new Date()) {
    return { error: "That code has expired. Request a new one below." };
  }

  if (row.attempts >= MAX_VERIFY_ATTEMPTS) {
    return { error: "Too many incorrect attempts. Request a new code below." };
  }

  if (row.code !== code) {
    await adminClient
      .from("email_verification_codes")
      .update({ attempts: row.attempts + 1 })
      .eq("id", row.id);
    return { error: "That code is incorrect. Please try again." };
  }

  return { error: null, userId: row.user_id, codeRowId: row.id };
}

export async function consumeCode(codeRowId) {
  const adminClient = createAdminClient();
  await adminClient.from("email_verification_codes").delete().eq("id", codeRowId);
}
