import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// A plain, sessionless client - no cookies(), no auth. Exists specifically
// for reads that are public-RLS ("using (true)") and need to run inside a
// "use cache" function (system_settings), where touching next/headers'
// cookies() isn't allowed since a cached result can't depend on per-request
// dynamic data.
export function createAnonClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
