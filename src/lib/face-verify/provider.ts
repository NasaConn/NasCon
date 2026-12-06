/**
 * Face verification provider adapter interface.
 *
 * Every provider (SmileID, bytid, future ones) implements this
 * interface. The rest of the application never imports a concrete
 * provider directly — it imports `getVerificationProvider()`
 * from the registry.
 */
import type {
  ProviderVerificationResult,
  SessionRequest,
  VerificationSession,
} from "./types";

export interface FaceVerifyProviderAdapter {
  /** Unique provider key, e.g. "smile_identity". */
  readonly key: string;

  /** Human-readable name for UI. */
  readonly label: string;

  /** True when all required env vars for this provider are present. */
  isConfigured(): boolean;

  /**
   * Create a verification session. Called from a server action
   * AFTER explicit consent has been recorded.
   */
  createSession(request: SessionRequest): Promise<VerificationSession>;

  /**
   * Verify the webhook signature. Throws on mismatch or
   * when the payload is stale (replay prevention).
   */
  verifyWebhookSignature(rawBody: string, signature: string, timestamp: string): void;

  /**
   * Parse and normalize a provider webhook payload.
   * Throws on malformed payloads.
   */
  parseWebhookResult(rawBody: string): ProviderVerificationResult;
}
