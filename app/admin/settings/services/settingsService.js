"use server";

import { updateTag } from "next/cache";
import { createClient } from "@/shared/lib/supabase/server";
import { requireRole, ROLE } from "@/shared/lib/auth";
import { deriveThemeColors, isValidHexColor } from "@/shared/lib/color";
import { logAuditEvent } from "@/shared/services/auditLogService";
import { SETTINGS_CACHE_TAG, DEFAULT_THEME_COLORS } from "@/shared/services/systemSettingsService";

export async function updateThemeColor(primaryHex) {
  const supabase = await createClient();
  const { user, error: authError } = await requireRole(supabase, [ROLE.CHAIRMAN]);
  if (authError) return { error: "You don't have permission to do this." };

  if (!isValidHexColor(primaryHex)) {
    return { error: "Enter a valid color." };
  }

  const themeColors = deriveThemeColors(primaryHex);

  const { error } = await supabase
    .from("system_settings")
    .update({ theme_colors: themeColors, updated_at: new Date().toISOString(), updated_by: user.id })
    .eq("id", 1);

  if (error) {
    console.error("[settingsService] Failed to update theme color:", error);
    return { error: "Something went wrong saving the color. Please try again." };
  }

  await logAuditEvent({
    actorId: user.id,
    action: "settings.theme_color_update",
    targetTable: "system_settings",
    details: { primaryHex },
  });

  // updateTag(), not revalidateTag(): under Cache Components, revalidateTag
  // is stale-while-revalidate (the Chairman's own very next render could
  // still see the old color), which is exactly the bug this fixed - a
  // Chairman saving a color and only the live preview swatch updating while
  // the real site stayed on the old color everywhere, including dark mode.
  // updateTag immediately expires the tag so the router.refresh() that
  // follows this action is guaranteed a fresh read, not a stale one.
  updateTag(SETTINGS_CACHE_TAG);

  return { error: null };
}

export async function resetThemeColor() {
  return updateThemeColor(DEFAULT_THEME_COLORS.light.primary);
}
