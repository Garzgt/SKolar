"use server";

import { cookies } from "next/headers";
import { createClient } from "@/shared/lib/supabase/server";
import { resolveHomeRoute } from "@/shared/lib/auth";
import { loginSchema } from "./loginSchema";

export async function loginUser(values) {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const { email, password, rememberMe } = parsed.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const code = error.code ?? "";
    const message = error.message?.toLowerCase() ?? "";

    if (code === "email_not_confirmed" || message.includes("not confirmed")) {
      return { error: "Please verify your email before logging in.", needsVerification: true };
    }
    if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
      return { error: "Incorrect email or password." };
    }
    return { error: "Something went wrong logging in. Please try again." };
  }

  if (!rememberMe) {
    // Supabase's session cookies persist for weeks by default. If the user
    // didn't check "Remember me", downgrade them to session-only cookies
    // (same name/value, no expiry) so they're cleared when the browser
    // closes instead of keeping them signed in.
    //
    // httpOnly is deliberately left false (matching @supabase/ssr's own
    // default for these cookies): the browser-side Supabase client reads
    // its session straight from this cookie, which an httpOnly flag would
    // silently break for anything client-side — e.g. Realtime subscriptions
    // would report "SUBSCRIBED" successfully but never actually receive
    // events, since the socket would have no way to authenticate.
    const cookieStore = await cookies();
    const authCookies = cookieStore
      .getAll()
      .filter((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

    for (const cookie of authCookies) {
      cookieStore.set(cookie.name, cookie.value, {
        path: "/",
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      });
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, must_change_password")
    .eq("id", data.user.id)
    .single();

  return { error: null, redirectTo: resolveHomeRoute(profile) };
}
