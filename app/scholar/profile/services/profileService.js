"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { changePassword as sharedChangePassword } from "@/shared/services/accountService";
import { profileInfoSchema } from "./profileSchema";

export async function getProfileData() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "first_name, middle_name, last_name, birthdate, sex, address, contact_no, guardian_name, guardian_contact"
    )
    .eq("id", user.id)
    .single();

  return { profile, email: user.email };
}

export async function updateProfileInfo(values) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const parsed = profileInfoSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }
  const data = parsed.data;

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: data.firstName,
      middle_name: data.middleName || null,
      last_name: data.lastName,
      birthdate: data.birthdate,
      sex: data.sex,
      address: data.address,
      contact_no: data.contactNo,
      guardian_name: data.guardianName,
      guardian_contact: data.guardianContact,
    })
    .eq("id", user.id);

  if (error) {
    console.error("[profileService] Failed to update profile:", error);
    return { error: "Something went wrong saving your information. Please try again." };
  }

  return { error: null };
}

// Promoted to shared/services/accountService.js, which every "change your
// password" flow in the app now shares. Wrapped (not re-exported directly)
// because a "use server" file's exports must each be an async function
// declared in that file - a bare `export { x } from "..."` doesn't satisfy
// that static shape even though the underlying function already is async.
export async function changePassword(values) {
  return sharedChangePassword(values);
}
