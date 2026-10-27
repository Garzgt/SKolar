import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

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
      .select("role")
      .eq("id", user.id)
      .single();

    // Already-authenticated users shouldn't see the login form again.
    // Redirecting here (before any HTML renders) avoids the flash a
    // page-level redirect would cause once the login page starts streaming.
    if (isLoginRoute) {
      return NextResponse.redirect(
        new URL(profile?.role === "super_admin" ? "/admin/dashboard" : "/scholar/dashboard", request.url)
      );
    }

    if (isAdminRoute && profile?.role !== "super_admin") {
      return NextResponse.redirect(new URL("/scholar/dashboard", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/scholar/:path*", "/admin/:path*", "/login"],
};
