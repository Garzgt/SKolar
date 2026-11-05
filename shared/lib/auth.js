// Plain functions, deliberately with no "use server"/"use client" directive
// and no next/headers dependency, so this file is importable from both
// Server Actions AND middleware.js (which runs on the Edge runtime and
// can't import a "use server" export as a normal callable).
import { ROLE, ADMIN_TIER_ROLES } from "./constants";

// Replaces the 4 near-identical requireAdmin(supabase) helpers that used to
// live one copy each in adminApplicationsService.js, adminPeriodsService.js,
// adminDisbursementsService.js, and announcementService.js. Returns a
// structural result (not a UI-facing string) so callers - a Server Action
// wanting a friendly error message, or middleware wanting a redirect -
// decide what to do with it themselves.
export async function requireRole(supabase, allowedRoles) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, error: "unauthenticated" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || !allowedRoles.includes(profile.role)) {
    return { user, profile: profile ?? null, error: "forbidden" };
  }

  return { user, profile, error: null };
}

// Kagawad's narrow slice of /admin/*. Chairman has no allowlist - they keep
// full access. Checked via the same pathname.startsWith() idiom middleware
// already uses for isAdminRoute/isScholarRoute.
export const KAGAWAD_ALLOWED_PATH_PREFIXES = [
  "/admin/dashboard",
  "/admin/applications",
  "/admin/profile",
  "/admin/force-password-change",
];

export function isAdminPathAllowedForRole(pathname, role) {
  if (role === ROLE.CHAIRMAN) return true;
  if (role === ROLE.KAGAWAD) {
    return KAGAWAD_ALLOWED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  }
  return false;
}

// The post-login/post-middleware "where should this person land" decision,
// previously duplicated between middleware.js and loginService.js. A
// Kagawad who still has must_change_password set always lands on the
// forced-change page first, regardless of which tier they are.
export function resolveHomeRoute(profile) {
  if (!profile) return "/login";
  if (ADMIN_TIER_ROLES.includes(profile.role)) {
    if (profile.must_change_password) return "/admin/force-password-change";
    return "/admin/dashboard";
  }
  return "/scholar/dashboard";
}

export { ROLE, ADMIN_TIER_ROLES };
