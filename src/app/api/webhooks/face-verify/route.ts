/**
 * POST /api/webhooks/face-verify
 *
 * Receives signed verification results from the active provider
 * (SmileID by default) and applies them server-side.
 *
 * Security model:
 *  1. Raw body read once, before any parsing.
 *  2. HMAC signature + timestamp verified (replay window: 10 min).
 *  3. resultId inserted into processed_webhooks (PK) — a replay
 *     duplicates the key and is rejected.
 *  4. Only the service-role client writes is_verified.
 *  5. Every transition lands in the verification_events audit trail.
 *
 * The browser can never call this path usefully: it has no signing
 * secret and cannot forge the HMAC.
 */
import { type NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getVerificationProvider,
  ProviderError,
  ProviderNotConfiguredError,
} from "@/lib/face-verify";

export async function POST(request: NextRequest): Promise<NextResponse> {
  // ── 1. No provider configured → nothing can be legitimately delivered ─────
  const provider = getVerificationProvider();
  if (!provider) {
    return NextResponse.json(
      { error: "No verification provider is configured." },
      { status: 503 },
    );
  }

  // ── 2. Read the raw body BEFORE parsing ─────────────────────────────────────
  const rawBody = await request.text();

  const signature =
    request.headers.get("x-signature") ??
    request.headers.get("x-smile-signature") ??
    "";
  const timestamp =
    request.headers.get("x-signature-timestamp") ??
    request.headers.get("x-timestamp") ??
    "";

  if (!signature || !timestamp) {
    return NextResponse.json(
      { error: "Missing signature headers." },
      { status: 401 },
    );
  }

  // ── 3. Verify signature + freshness ────────────────────────────────────────
  try {
    provider.verifyWebhookSignature(rawBody, signature, timestamp);
  } catch (err) {
    const message =
      err instanceof ProviderError || err instanceof ProviderNotConfiguredError
        ? err.message
        : "Signature verification failed.";
    return NextResponse.json({ error: message }, { status: 401 });
  }

  // ── 4. Parse the payload ────────────────────────────────────────────────────
  let result;
  try {
    result = provider.parseWebhookResult(rawBody);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Malformed payload." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const adminDb = admin as any;

  // ── 5. Idempotency: reject replays ─────────────────────────────────────────
  const { error: insertError } = await adminDb
    .from("processed_webhooks")
    .insert({ id: result.resultId, provider: provider.key });

  if (insertError) {
    return NextResponse.json(
      { received: true, duplicate: true },
      { status: 200 },
    );
  }

  // ── 6. Find the verification row by job_id ─────────────────────────────────
  const { data: vf } = await adminDb
    .from("face_verifications")
    .select("id, profile_id, status, consent_at")
    .eq("job_id", result.jobId)
    .maybeSingle();

  if (!vf) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const row = vf as {
    id: string;
    profile_id: string;
    status: string;
    consent_at: string | null;
  };

  // ── 7. Never apply a result without recorded consent ──────────────────────
  if (!row.consent_at) {
    await adminDb.from("verification_events").insert({
      verification_id: row.id,
      profile_id:      row.profile_id,
      event_type:      "failed",
      actor:           "provider",
      detail:          { reason: "result_without_consent", resultId: result.resultId },
    });
    return NextResponse.json({ received: true }, { status: 200 });
  }

  // ── 8. Apply the outcome ──────────────────────────────────────────────────
  const now = new Date().toISOString();

  if (result.outcome === "passed") {
    await adminDb
      .from("face_verifications")
      .update({
        status:              "passed",
        verified_at:         now,
        expires_at:          new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
        last_failure_reason: null,
      })
      .eq("id", row.id);

    await adminDb
      .from("profiles")
      .update({ is_verified: true })
      .eq("id", row.profile_id);

    await adminDb.from("verification_events").insert({
      verification_id: row.id,
      profile_id:      row.profile_id,
      event_type:      "passed",
      actor:           "provider",
      detail:          { resultId: result.resultId, code: result.providerCode },
    });
  } else if (result.outcome === "manual_review") {
    await adminDb
      .from("face_verifications")
      .update({ status: "manual_review" })
      .eq("id", row.id);

    await adminDb.from("verification_events").insert({
      verification_id: row.id,
      profile_id:      row.profile_id,
      event_type:      "manual_review",
      actor:           "provider",
      detail:          { resultId: result.resultId, reason: result.reason },
    });
  } else if (result.outcome === "expired") {
    await adminDb
      .from("face_verifications")
      .update({ status: "expired" })
      .eq("id", row.id);

    await adminDb.from("verification_events").insert({
      verification_id: row.id,
      profile_id:      row.profile_id,
      event_type:      "expired",
      actor:           "provider",
      detail:          { resultId: result.resultId },
    });
  } else {
    await adminDb
      .from("face_verifications")
      .update({
        status:              "failed",
        last_failure_reason: result.reason ?? "Verification failed",
      })
      .eq("id", row.id);

    await adminDb.from("verification_events").insert({
      verification_id: row.id,
      profile_id:      row.profile_id,
      event_type:      "failed",
      actor:           "provider",
      detail:          { resultId: result.resultId, reason: result.reason },
    });
  }

  // Notify the user in-app
  await adminDb.from("notifications").insert({
    profile_id: row.profile_id,
    type:       "system",
    payload:    {
      event:  "verification_update",
      status: result.outcome,
    },
  });

  return NextResponse.json({ received: true }, { status: 200 });
}
