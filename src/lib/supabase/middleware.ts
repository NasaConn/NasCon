/**
 * Supabase session-refresh helper for Next.js middleware.
 *
 * This must be called from src/middleware.ts on every request so that
 * the user's Supabase session cookie is kept fresh.
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { Database } from "@/types/database";

function getEnvVar(key: string): string {
  // In middleware, env vars may not be set yet during local dev (Phase 1).
  // Return an empty string so the client can be constructed without crashing.
  return process.env[key] ?? "";
}

/**
 * Refresh the Supabase auth session inside Next.js middleware.
 * Returns the (possibly mutated) response with updated Set-Cookie headers.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>,
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refreshes the session. Do not remove this line.
  await supabase.auth.getUser();

  return supabaseResponse;
}
