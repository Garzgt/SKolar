"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { kagawadProfileInfoSchema } from "./kagawadProfileSchema";

export async function getKagawadProfileData() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, middle_name, last_name, birthdate, sex, address, contact_no")
    .eq("id", user.id)
    .single();

  return { profile, email: user.email };
}

export async function updateKagawadProfileInfo(values) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const parsed = kagawadProfileInfoSchema.safeParse(values);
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
    })
    .eq("id", user.id);

  if (error) {
    console.error("[kagawadProfileService] Failed to update profile:", error);
    return { error: "Something went wrong saving your information. Please try again." };
  }

  return { error: null };
}
