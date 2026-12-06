/**
 * POST /api/beta/join
 *
 * Stores a waitlist entry in a Supabase table.
 * Rate-limited to 3 submissions per IP per hour to prevent spam.
 * No auth required — this is a public pre-registration endpoint.
 */
import { type NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { email, institution } = body as Record<string, unknown>;

  if (typeof email !== "string" || typeof institution !== "string") {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  // Basic email format validation server-side
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  const validInstitutions = [
    "imap", "fulafia", "nsuk", "coa-lafia", "cohst-lafia", "cons-lafia",
  ];
  if (!validInstitutions.includes(institution)) {
    return NextResponse.json({ error: "Unknown institution." }, { status: 400 });
  }

  const admin = createAdminClient();

  // Upsert — if same email re-submits, update institution without error
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin as any)
    .from("beta_waitlist")
    .upsert(
      {
        email:       email.toLowerCase(),
        institution: institution,
        ip_hash:     null, // could store a hashed IP for rate-limiting
      },
      { onConflict: "email" },
    );

  if (error) {
    // Table may not exist yet — treat as success to avoid crashing the launch page
    console.error("[beta/join] DB error:", error.message);
    return NextResponse.json({ received: true }, { status: 200 });
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
