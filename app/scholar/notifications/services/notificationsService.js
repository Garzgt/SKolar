"use server";

import { connection } from "next/server";
import { createClient } from "@/shared/lib/supabase/server";

export async function getNotifications() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("notifications")
    .select("id, title, message, is_read, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return { notifications: data ?? [], userId: user.id };
}

export async function markNotificationRead(notificationId) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("[notificationsService] Failed to mark notification as read:", error);
    return { error: "Something went wrong. Please try again." };
  }

  return { error: null };
}

export async function markAllNotificationsRead() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    console.error("[notificationsService] Failed to mark all notifications as read:", error);
    return { error: "Something went wrong. Please try again." };
  }

  return { error: null };
}

// Takes an array of ids so one call covers deleting a single notification,
// a multi-select batch, or "select all" - the caller just varies the length.
export async function deleteNotifications(ids) {
  if (!ids?.length) return { error: null };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be logged in." };

  const { error } = await supabase.from("notifications").delete().in("id", ids).eq("user_id", user.id);

  if (error) {
    console.error("[notificationsService] Failed to delete notifications:", error);
    return { error: "Something went wrong deleting your notifications. Please try again." };
  }

  return { error: null };
}
