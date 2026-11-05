"use server";

import { z } from "zod";
import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { findUserIdByEmail } from "@/shared/lib/supabase/adminLookup";
import { requireRole, ROLE } from "@/shared/lib/auth";
import { sendEmail } from "./emailService";
import { kagawadInviteEmail } from "./emailTemplates";
import { logAuditEvent } from "./auditLogService";

// Large enough that GoTrue treats it as "indefinite" for this app's
// purposes. Kept behind this one named export so the magic duration string
// only ever needs to exist in one place.
const BAN_FOREVER = "876000h";
const UNBAN = "none";

const LOWER = "abcdefghjkmnpqrstuvwxyz"; // i, l, o excluded - easy to misread
const UPPER = "ABCDEFGHJKMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const SPECIAL = "!@#$%^&*";
const ALL_CLASSES = LOWER + UPPER + DIGITS + SPECIAL;

function randomFrom(set) {
  return set[Math.floor(Math.random() * set.length)];
}

// Draws explicitly from each character class passwordSchema requires, then
// shuffles - not a base64 blob hoping to happen to satisfy the rules.
// Not exported: a "use server" file's exports must all be async Server
// Actions, and this is only ever used internally by inviteKagawad() below.
function generateTempPassword(length = 14) {
  const required = [randomFrom(LOWER), randomFrom(UPPER), randomFrom(DIGITS), randomFrom(SPECIAL)];
  const rest = Array.from({ length: Math.max(length - required.length, 0) }, () => randomFrom(ALL_CLASSES));
  const chars = [...required, ...rest];

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

const inviteKagawadSchema = z.object({
  firstName: z.string().trim().min(1, "Enter their first name"),
  middleName: z.string().trim().optional(),
  lastName: z.string().trim().min(1, "Enter their last name"),
  email: z.string().trim().email("Enter a valid email address"),
});

export async function inviteKagawad(values) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { error: "You don't have permission to do this." };

  const parsed = inviteKagawadSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }
  const { firstName, middleName, lastName, email } = parsed.data;

  const adminClient = createAdminClient();

  // Any existing account, not just an existing admin - promoting a scholar's
  // own account to Kagawad would let them end up reviewing their own
  // application, which the RLS policies have no carve-out for.
  const existingId = await findUserIdByEmail(adminClient, email);
  if (existingId) {
    return { error: "An account with this email already exists." };
  }

  const temporaryPassword = generateTempPassword();

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password: temporaryPassword,
    email_confirm: true,
    user_metadata: { first_name: firstName, middle_name: middleName || null, last_name: lastName },
  });

  if (error) {
    console.error("[kagawadAccountService] Failed to create Kagawad account:", error);
    return { error: "Something went wrong creating the account. Please try again." };
  }

  const newUserId = data.user.id;

  // The handle_new_user() trigger fires synchronously inside the same
  // transaction as createUser(), so the profiles row already exists here -
  // no retry needed. Names are set explicitly here too (not left to the
  // trigger alone) so the Chairman immediately sees who this account
  // belongs to on the Manage Admins list, instead of just an email until
  // the Kagawad eventually fills out their own Profile page. Treated as
  // fatal: if this fails, don't send the invite email, or the Chairman
  // would hand out credentials to an account that's actually still a
  // powerless "applicant".
  const { data: updated, error: updateError } = await adminClient
    .from("profiles")
    .update({
      role: ROLE.KAGAWAD,
      must_change_password: true,
      first_name: firstName,
      middle_name: middleName || null,
      last_name: lastName,
    })
    .eq("id", newUserId)
    .select("role")
    .single();

  if (updateError || updated?.role !== ROLE.KAGAWAD) {
    console.error("[kagawadAccountService] Failed to set Kagawad role:", updateError);
    return {
      error: "The account was created but could not be set up as a Kagawad. Please remove it in Supabase and try again.",
    };
  }

  try {
    const { subject, html } = kagawadInviteEmail({ email, temporaryPassword });
    await sendEmail({ to: email, subject, html });
  } catch (sendError) {
    console.error("[kagawadAccountService] Failed to send invite email:", sendError);
    return {
      error: "The account was created, but the invite email failed to send. Share the temporary password with them directly.",
    };
  }

  await logAuditEvent({
    actorId: user.id,
    action: "kagawad.invite",
    targetTable: "profiles",
    targetId: newUserId,
    details: { email, firstName, lastName },
  });

  return { error: null };
}

export async function setKagawadActive(userId, isActive) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { error: "You don't have permission to do this." };

  const adminClient = createAdminClient();
  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    ban_duration: isActive ? UNBAN : BAN_FOREVER,
  });

  if (error) {
    console.error("[kagawadAccountService] Failed to update account status:", error);
    return { error: "Something went wrong updating this account. Please try again." };
  }

  await logAuditEvent({
    actorId: user.id,
    action: isActive ? "kagawad.reactivate" : "kagawad.deactivate",
    targetTable: "profiles",
    targetId: userId,
  });

  return { error: null };
}

// Permanently removes the account (auth.users row, which cascades to
// delete the profiles row per its own ON DELETE CASCADE). Their past audit
// log entries are NOT touched or removed - 0013_audit_logs_actor_on_delete.sql
// set audit_logs.actor_id to ON DELETE SET NULL specifically so this never
// fails with a foreign-key error just because the Kagawad already reviewed
// something, and never requires scrubbing the "tamper-proof" trail to make
// the delete possible.
export async function deleteKagawad(userId) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { error: "You don't have permission to do this." };

  const adminClient = createAdminClient();
  const { data: targetUser } = await adminClient.auth.admin.getUserById(userId);
  const email = targetUser?.user?.email ?? null;

  const { error } = await adminClient.auth.admin.deleteUser(userId);

  if (error) {
    console.error("[kagawadAccountService] Failed to delete Kagawad account:", error);
    return { error: "Something went wrong deleting this account. Please try again." };
  }

  await logAuditEvent({
    actorId: user.id,
    action: "kagawad.delete",
    targetTable: "profiles",
    targetId: userId,
    details: { email },
  });

  return { error: null };
}

export async function getKagawadList() {
  await connection();
  const supabase = await createClient();
  const { error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return [];

  const adminClient = createAdminClient();
  const { data: profiles } = await adminClient
    .from("profiles")
    .select("id, first_name, middle_name, last_name, created_at")
    .eq("role", ROLE.KAGAWAD)
    .order("created_at", { ascending: false });

  if (!profiles?.length) return [];

  // Small set at barangay scale (8 Kagawad, not 8,000) - one lookup per row
  // to get email + ban status is fine, no need for listUsers() pagination.
  return Promise.all(
    profiles.map(async (profile) => {
      const { data } = await adminClient.auth.admin.getUserById(profile.id);
      const bannedUntil = data?.user?.banned_until;
      const isActive = !bannedUntil || new Date(bannedUntil) <= new Date();
      return {
        ...profile,
        email: data?.user?.email ?? null,
        isActive,
        lastSignInAt: data?.user?.last_sign_in_at ?? null,
      };
    })
  );
}
