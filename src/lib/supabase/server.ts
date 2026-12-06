/**
 * Supabase server client.
 *
 * Creates a per-request Supabase client that reads/writes auth cookies
 * via Next.js cookies(). Use this in:
 *   - Server Components
 *   - Server Actions
 *   - Route Handlers
 *
 * Never use this in Client Components.
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

function getEnvVar(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing environment variable: ${key}. ` +
        "Ensure it is set in .env.local before starting the app.",
    );
  }
  return value;
}

/**
 * Returns a typed Supabase server client bound to the current request's cookies.
 * Must be called inside a Server Component, Server Action, or Route Handler.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>,
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // setAll is called from a Server Component — cookies can only be
            // mutated from Server Actions or Route Handlers. Safe to ignore here
            // because the middleware refreshes the session separately.
          }
        },
      },
    },
  );
}
