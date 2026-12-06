/**
 * SmileID (usesmileid.com) face verification adapter.
 *
 * Env vars:
 *   SMILEID_PARTNER_ID        — partner ID from the SmileID portal
 *   SMILEID_API_KEY            — API key (server only)
 *   SMILEID_WEBHOOK_SECRET    — HMAC secret used to verify webhook payloads
 *
 * When these are absent the adapter reports isConfigured() = false
 * and the application shows its "verification unavailable" state.
 * No verification is ever simulated.
 */
import { createHmac, timingSafeEqual } from "crypto";
import type { FaceVerifyProviderAdapter } from "./provider";
import {
  ProviderNotConfiguredError,
  ProviderError,
  type ProviderVerificationResult,
  type SessionRequest,
  type VerificationSession,
} from "./types";

const PARTNER_ID   = () => process.env["SMILEID_PARTNER_ID"] ?? "";
const API_KEY      = () => process.env["SMILEID_API_KEY"] ?? "";
const WEBHOOK_SEC  = () => process.env["SMILEID_WEBHOOK_SECRET"] ?? "";

/** Webhooks older than this are rejected (replay prevention). */
const MAX_WEBHOOK_AGE_MS = 10 * 60 * 1000; // 10 minutes

export class SmileIdentityAdapter implements FaceVerifyProviderAdapter {
  readonly key = "smile_identity";
  readonly label = "SmileID";

  isConfigured(): boolean {
    return Boolean(PARTNER_ID() && API_KEY() && WEBHOOK_SEC());
  }

  async createSession(request: SessionRequest): Promise<VerificationSession> {
    if (!this.isConfigured()) throw new ProviderNotConfiguredError(this.key);

    // SmileID Web API: create a job. The real call is a signed POST to
    // https://api.smileidentity.com/v2/smart_selfie_verification
    // (product family chosen at activation). We implement the call shape
    // now; credentials activate it.
    const body = JSON.stringify({
      partner_id:   PARTNER_ID(),
      user_id:      request.profileId,
      callback_url: request.callbackUrl,
      source_sdk:   "web",
      job_type:     "SMART_SELFIE_AUTHENTICATION",
    });

    const signature = createHmac("sha256", API_KEY()).update(body).digest("hex");

    const res = await fetch("https://api.smileid.com/v2/smart_selfie_verification", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Smile-Api-Signature": signature,
      },
      body,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new ProviderError(
        `SmileID session creation failed (${res.status}): ${text.slice(0, 300)}`,
        this.key,
        res.status >= 500,
      );
    }

    const data = (await res.json()) as {
      job_id?: string;
      upload_url?: string;
      token?: string;
    };

    if (!data.job_id) {
      throw new ProviderError("SmileID did not return a job ID.", this.key);
    }

    return {
      jobId: data.job_id,
      // SmileID Web SDK is initialised with a token; the client opens
      // the Smile-hosted capture flow with it.
      sessionToken: data.token ?? data.job_id,
      integration: "sdk_token",
      expiresInSeconds: 15 * 60,
    };
  }

  /**
   * SmileID webhooks are signed with the API key. The signature
   * covers the raw body; the timestamp guards against replay.
   */
  verifyWebhookSignature(rawBody: string, signature: string, timestamp: string): void {
    if (!this.isConfigured()) throw new ProviderNotConfiguredError(this.key);

    // 1. Freshness window
    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > MAX_WEBHOOK_AGE_MS) {
      throw new ProviderError("Webhook timestamp outside the freshness window.", this.key);
    }

    // 2. HMAC over timestamp + body
    const expected = createHmac("sha256", WEBHOOK_SEC())
      .update(`${timestamp}${rawBody}`)
      .digest("hex");

    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(signature.replace(/^sha256=/, ""), "hex");

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new ProviderError("Webhook signature verification failed.", this.key);
    }
  }

  parseWebhookResult(rawBody: string): ProviderVerificationResult {
    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      throw new ProviderError("Webhook payload is not valid JSON.", this.key);
    }

    const jobId = typeof payload["job_id"] === "string" ? payload["job_id"] : undefined;
    const resultId =
      typeof payload["result_id"] === "string" ? payload["result_id"] : jobId;
    const code = typeof payload["code"] === "string" ? payload["code"] : undefined;
    const resultText =
      typeof payload["result_text"] === "string" ? payload["result_text"] : "";

    if (!jobId || !resultId) {
      throw new ProviderError("Webhook payload missing job/result ID.", this.key);
    }

    // SmileID codes: 1010 = approved, 08xx = failures.
    // Anything unrecoverable routes to manual review.
    let outcome: ProviderVerificationResult["outcome"];
    if (code === "1010" || /approved|verified/i.test(resultText)) {
      outcome = "passed";
    } else if (/duplicate|low quality/i.test(resultText)) {
      outcome = "manual_review";
    } else {
      outcome = "failed";
    }

    return {
      resultId,
      jobId,
      outcome,
      reason: resultText || undefined,
      providerCode: code,
    };
  }
}
