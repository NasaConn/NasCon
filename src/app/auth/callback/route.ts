/**
 * GET /auth/callback
 *
 * Supabase exchanges the one-time code (OTP) from email links here.
 * After exchange the user has an active session and is redirected.
 *
 * Used by:
 *  - Email confirmation (sign-up flow)
 *  - Password reset links
 */
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/discover";

  // Sanitise the redirect target — only allow relative paths
  const safeNext = next.startsWith("/") ? next : "/discover";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  // Code missing or exchange failed — send to sign-in with error message
  return NextResponse.redirect(`${origin}/sign-in?error=verification-failed`);
}
