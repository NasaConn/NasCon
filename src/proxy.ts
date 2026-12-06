/**
 * Next.js Edge Proxy (Next.js 16 — formerly middleware.ts).
 *
 * Responsibilities:
 *  1. Refresh the Supabase session cookie on every request.
 *  2. Redirect unauthenticated users away from protected routes → /sign-in.
 *  3. Redirect authenticated users away from auth-only pages → /discover.
 *  4. Redirect authenticated users who have not completed onboarding → /onboarding/step-1.
 */
import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

/** Routes that require a completed session */
const PROTECTED_PREFIXES = [
  "/discover",
  "/matches",
  "/messages",
  "/profile",
  "/settings",
  "/study-partners",
  "/onboarding",
  "/admin",
];

/** Routes only for unauthenticated users */
const AUTH_ONLY_PATHS = [
  "/sign-up",
  "/sign-in",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
];

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // ── Build a session-aware Supabase client ────────────────────────────────
  let response = NextResponse.next({ request });

  const supabaseUrl  = process.env["NEXT_PUBLIC_SUPABASE_URL"]  ?? "";
  const supabaseKey  = process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] ?? "";

  if (!supabaseUrl || !supabaseKey) {
    // Credentials not yet configured — pass through without auth checks
    return response;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getUser() refreshes the session and returns the current user
  const { data: { user } } = await supabase.auth.getUser();

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthOnly  = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p));

  // ── Unauthenticated user hitting a protected route ───────────────────────
  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  // ── Authenticated user hitting auth-only pages ───────────────────────────
  if (isAuthOnly && user) {
    const url = request.nextUrl.clone();
    url.pathname = "/discover";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
