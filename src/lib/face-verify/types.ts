/**
 * Provider-independent face verification types.
 * The application only ever speaks these types. Providers translate
 * to and from their own payload shapes inside their adapter.
 */

/** All verification lifecycle states the app recognises. */
export type VerificationState =
  | "not_started"
  | "in_progress"
  | "verified"
  | "failed"
  | "manual_review"
  | "expired"
  | "revoked";

/** A normalized provider result after webhook processing. */
export interface ProviderVerificationResult {
  /** Provider job/result ID — used for idempotency. */
  resultId: string;
  /** The referenced job ID (matches our stored job_id). */
  jobId: string;
  /** Normalized outcome. */
  outcome: "passed" | "failed" | "manual_review" | "expired";
  /** Human-readable failure reason, if any. Safe to display. */
  reason?: string;
  /** Raw provider code (e.g. "0810") for audit. */
  providerCode?: string;
}

/** What a provider needs to start a session. */
export interface SessionRequest {
  profileId: string;
  /** Signed URL / reference of the user's primary photo, for 1:1 comparison where supported. */
  primaryPhotoUrl: string | null;
  /** Where the provider should return the user. */
  callbackUrl: string;
}

/** What a provider returns when a session is successfully created. */
export interface VerificationSession {
  /** Provider job ID. */
  jobId: string;
  /** Token / URL the client uses to open the provider capture UI. */
  sessionToken: string;
  /** How the client should consume the session. */
  integration: "redirect" | "sdk_token";
  /** Seconds until the session expires. */
  expiresInSeconds: number;
}

/** Errors thrown by adapters. */
export class ProviderNotConfiguredError extends Error {
  constructor(provider: string) {
    super(
      `Face verification provider "${provider}" is not configured. ` +
        "Set the required environment variables to enable verification.",
    );
    this.name = "ProviderNotConfiguredError";
  }
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}
