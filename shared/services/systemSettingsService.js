import "server-only";
import { cacheTag } from "next/cache";
import { createAnonClient } from "@/shared/lib/supabase/anon";

export const SETTINGS_CACHE_TAG = "system-settings";

// Pixel-identical to the hardcoded defaults in app/globals.css, used as the
// fallback if the settings row is ever missing (theoretical, since
// 0012_system_settings.sql seeds it - but the app code stays defensive).
export const DEFAULT_THEME_COLORS = {
  light: { primary: "#1e3a8a", primaryDark: "#15296b", primaryLight: "#dbeafe" },
  dark: { primary: "#4c7dff", primaryDark: "#15296b", primaryLight: "rgba(76, 125, 255, 0.16)" },
};

// Cache-tagged rather than connection()-opted-out: this app's
// cacheComponents:true means wrapping this in connection() from RootLayout
// would force the ENTIRE app dynamic, including the still-statically
// optimized login/register/forgot-password pages. A tagged cache read keeps
// RootLayout cacheable and resolves color as part of the prerendered shell
// (no flash-of-stream), while app/admin/settings/services/settingsService.js's
// updateTag() call - not revalidateTag(), which is stale-while-revalidate
// under Cache Components - guarantees the Chairman sees their own change on
// the very next render. Uses a sessionless anon client (not the cookie-based
// session client) since touching next/headers' cookies() isn't allowed
// inside a "use cache" function - and this read is public-RLS anyway.
export async function getSystemSettings() {
  "use cache";
  cacheTag(SETTINGS_CACHE_TAG);

  const supabase = createAnonClient();
  const { data } = await supabase.from("system_settings").select("theme_colors").eq("id", 1).maybeSingle();

  return { themeColors: data?.theme_colors ?? DEFAULT_THEME_COLORS };
}
