/**
 * Supabase browser client (singleton).
 *
 * Use this ONLY inside Client Components ("use client").
 * For Server Components and Server Actions, use the server client instead.
 *
 * NOTE: NEXT_PUBLIC_* variables must be accessed with literal keys
 * (process.env["NEXT_PUBLIC_X"]) so the bundler inlines them into the
 * client bundle. Dynamic key access is NOT inlined.
 */
"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

const SUPABASE_URL   = process.env["NEXT_PUBLIC_SUPABASE_URL"];
const SUPABASE_ANON  = process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];

/**
 * Create a typed Supabase browser client.
 * Call this once per component or use the hook pattern.
 */
export function createClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON) {
    throw new Error(
      "Missing Supabase environment variables. " +
        "Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY " +
        "are set in .env.local, then restart the dev server.",
    );
  }
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON);
}
