/**
 * Supabase service-role admin client.
 *
 * ⚠️  SERVER-SIDE ONLY — NEVER import this in Client Components, browser
 *     code, or any file that could be bundled for the browser.
 *
 * This client bypasses Row Level Security entirely. It is intended for:
 *   - Webhook handlers that must write on behalf of external services
 *     (e.g. face-verify result from SmileID)
 *   - Admin server actions that require cross-user data access
 *   - Database seed / migration helpers
 *
 * It must NEVER be used to serve user-facing read queries — use the
 * per-request server client (server.ts) for those.
 */
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

function getEnvVar(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing server-only environment variable: ${key}. ` +
        "Ensure it is set in .env.local and is NOT prefixed with NEXT_PUBLIC_.",
    );
  }
  return value;
}

/**
 * Returns a Supabase client authenticated with the service-role key.
 * Bypasses RLS. Call only from server-side code.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    getEnvVar("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        // Service role clients do not manage user sessions.
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );
}
