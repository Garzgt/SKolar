"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";
import { announcementSchema } from "./announcementSchema";

async function requireAdmin(supabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "super_admin") {
    return { error: "You don't have permission to do this." };
  }

  return { user };
}

export async function getAnnouncementsList() {
  await connection();
  const supabase = await createClient();

  const { data } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });

  return data ?? [];
}

export async function getAnnouncementDetail(id) {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("announcements").select("*").eq("id", id).maybeSingle();
  return data ?? null;
}

export async function createAnnouncement(input) {
  const supabase = await createClient();
  const { user, error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  const { title, body, published } = parsed.data;

  const { data, error } = await supabase
    .from("announcements")
    .insert({
      title,
      body,
      published,
      published_at: published ? new Date().toISOString() : null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[announcementService] Failed to create announcement:", error);
    return { error: "Something went wrong posting the announcement. Please try again." };
  }

  return { error: null, id: data.id };
}

export async function updateAnnouncement(id, input) {
  const supabase = await createClient();
  const { error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  const { title, body, published } = parsed.data;

  // Only stamp a fresh published_at the moment an announcement first
  // becomes published - re-saving an already-published post (or unpublishing
  // one) shouldn't bump the date shown on the landing page.
  const { data: existing } = await supabase
    .from("announcements")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();

  const published_at = published ? existing?.published_at ?? new Date().toISOString() : existing?.published_at ?? null;

  const { error } = await supabase.from("announcements").update({ title, body, published, published_at }).eq("id", id);

  if (error) {
    console.error("[announcementService] Failed to update announcement:", error);
    return { error: "Something went wrong updating the announcement. Please try again." };
  }

  return { error: null };
}

export async function setAnnouncementPublished(id, published) {
  const supabase = await createClient();
  const { error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const { data: existing } = await supabase
    .from("announcements")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();

  const published_at = published ? existing?.published_at ?? new Date().toISOString() : existing?.published_at ?? null;

  const { error } = await supabase.from("announcements").update({ published, published_at }).eq("id", id);

  if (error) {
    console.error("[announcementService] Failed to toggle publish state:", error);
    return { error: "Something went wrong. Please try again." };
  }

  return { error: null };
}

export async function deleteAnnouncement(id) {
  const supabase = await createClient();
  const { error: authError } = await requireAdmin(supabase);
  if (authError) return { error: authError };

  const { error } = await supabase.from("announcements").delete().eq("id", id);

  if (error) {
    console.error("[announcementService] Failed to delete announcement:", error);
    return { error: "Something went wrong deleting the announcement. Please try again." };
  }

  return { error: null };
}
