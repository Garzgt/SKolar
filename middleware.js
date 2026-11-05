import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ADMIN_TIER_ROLES, isAdminPathAllowedForRole, resolveHomeRoute } from "@/shared/lib/auth";

const FORCE_PASSWORD_CHANGE_PATH = "/admin/force-password-change";

export async function middleware(request) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isScholarRoute = pathname.startsWith("/scholar");
  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/login";

  if ((isScholarRoute || isAdminRoute) && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && (isAdminRoute || isLoginRoute)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, must_change_password")
      .eq("id", user.id)
      .single();

    // Already-authenticated users shouldn't see the login form again.
    // Redirecting here (before any HTML renders) avoids the flash a
    // page-level redirect would cause once the login page starts streaming.
    if (isLoginRoute) {
      return NextResponse.redirect(new URL(resolveHomeRoute(profile), request.url));
    }

    if (isAdminRoute && !ADMIN_TIER_ROLES.includes(profile?.role)) {
      return NextResponse.redirect(new URL("/scholar/dashboard", request.url));
    }

    const isForceChangePath = pathname === FORCE_PASSWORD_CHANGE_PATH;

    // A freshly-invited Kagawad must change their temporary password before
    // reaching anything else - checked before the role allowlist below, so
    // this redirect fires even for a Kagawad whose allowlist wouldn't
    // otherwise include this path.
    if (profile?.must_change_password && !isForceChangePath) {
      return NextResponse.redirect(new URL(FORCE_PASSWORD_CHANGE_PATH, request.url));
    }
    if (!profile?.must_change_password && isForceChangePath) {
      return NextResponse.redirect(new URL(resolveHomeRoute(profile), request.url));
    }

    if (isAdminRoute && !isAdminPathAllowedForRole(pathname, profile?.role)) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/scholar/:path*", "/admin/:path*", "/login"],
};
