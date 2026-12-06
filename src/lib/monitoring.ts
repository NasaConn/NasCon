/**
 * Error monitoring — graceful Sentry integration.
 *
 * When NEXT_PUBLIC_SENTRY_DSN is set, errors are reported to Sentry.
 * When it is not set (local dev, early staging), the calls are no-ops.
 *
 * To activate:
 *  1. Create a project at sentry.io (free tier works for beta)
 *  2. npm install @sentry/nextjs
 *  3. Add NEXT_PUBLIC_SENTRY_DSN to your Vercel environment variables
 *  4. Uncomment the Sentry imports below and remove the stubs
 *
 * This file keeps the rest of the app clean — nothing else needs to change.
 */

const DSN = process.env["NEXT_PUBLIC_SENTRY_DSN"];
const isConfigured = Boolean(DSN);

/**
 * Capture an exception. No-op when Sentry is not configured.
 * Use in Server Components and Server Actions try/catch blocks.
 */
export function captureException(err: unknown, context?: Record<string, unknown>): void {
  if (!isConfigured) {
    if (process.env["NODE_ENV"] === "development") {
      console.error("[monitoring] captureException:", err, context);
    }
    return;
  }

  // ── Activate by installing @sentry/nextjs and uncommenting: ──────────────
  // import * as Sentry from "@sentry/nextjs";
  // Sentry.captureException(err, { extra: context });
}

/**
 * Capture a plain message. No-op when Sentry is not configured.
 */
export function captureMessage(message: string, level: "info" | "warning" | "error" = "info"): void {
  if (!isConfigured) {
    if (process.env["NODE_ENV"] === "development") {
      console.log(`[monitoring] captureMessage (${level}):`, message);
    }
    return;
  }

  // import * as Sentry from "@sentry/nextjs";
  // Sentry.captureMessage(message, level);
}
