/**
 * bytid.com face verification adapter — alternative provider.
 *
 * bytid offers liveness + 1:1 face match at ₦50 per session
 * (refunded if never completed). This adapter is registered but
 * dormant until credentials are configured:
 *
 *   BYTID_API_KEY
 *   BYTID_WEBHOOK_SECRET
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

const API_KEY = () => process.env["BYTID_API_KEY"] ?? "";
const WEBHOOK_SEC = () => process.env["BYTID_WEBHOOK_SECRET"] ?? "";

const MAX_WEBHOOK_AGE_MS = 10 * 60 * 1000;

export class BytidAdapter implements FaceVerifyProviderAdapter {
  readonly key = "bytid";
  readonly label = "bytid";

  isConfigured(): boolean {
    return Boolean(API_KEY() && WEBHOOK_SEC());
  }

  async createSession(request: SessionRequest): Promise<VerificationSession> {
    if (!this.isConfigured()) throw new ProviderNotConfiguredError(this.key);

    const res = await fetch("https://api.bytid.com/v1/liveness/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY()}`,
      },
      body: JSON.stringify({
        user_id: request.profileId,
        callback_url: request.callbackUrl,
      }),
    });

    if (!res.ok) {
      throw new ProviderError(
        `bytid session creation failed (${res.status}).`,
        this.key,
        res.status >= 500,
      );
    }

    const data = (await res.json()) as {
      session_id: string;
      session_token: string;
      expires_in: number;
    };

    return {
      jobId: data.session_id,
      sessionToken: data.session_token,
      integration: "redirect",
      expiresInSeconds: data.expires_in ?? 600,
    };
  }

  verifyWebhookSignature(rawBody: string, signature: string, timestamp: string): void {
    if (!this.isConfigured()) throw new ProviderNotConfiguredError(this.key);

    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > MAX_WEBHOOK_AGE_MS) {
      throw new ProviderError("Webhook timestamp outside the freshness window.", this.key);
    }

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

    const jobId = payload["session_id"];
    const resultId = payload["result_id"] ?? jobId;
    const status = payload["status"];

    if (typeof jobId !== "string" || typeof resultId !== "string") {
      throw new ProviderError("Webhook payload missing session/result ID.", this.key);
    }

    const outcome: ProviderVerificationResult["outcome"] =
      status === "verified"
        ? "passed"
        : status === "review"
          ? "manual_review"
          : "failed";

    return {
      resultId,
      jobId,
      outcome,
      reason: typeof status === "string" ? status : undefined,
    };
  }
}
