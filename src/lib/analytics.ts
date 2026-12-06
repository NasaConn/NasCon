/**
 * Privacy-respecting analytics — Plausible integration stub.
 *
 * Plausible (plausible.io) is a GDPR-compliant, cookieless analytics
 * tool — no cookie banner needed. Free for a 30-day trial.
 *
 * When NEXT_PUBLIC_PLAUSIBLE_DOMAIN is NOT set, all calls are no-ops.
 *
 * To activate:
 *  1. Create a free account at plausible.io
 *  2. Add your production domain (e.g. nascon.app)
 *  3. Set NEXT_PUBLIC_PLAUSIBLE_DOMAIN=nascon.app in Vercel env vars
 *  4. Add the script tag below to your root layout <head>
 *
 * Script tag (add to src/app/layout.tsx inside <head>):
 *   <script defer data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
 *           src="https://plausible.io/js/script.js" />
 *
 * What Plausible tracks (no personal data):
 *  - Page views and referrers
 *  - Country and device type (aggregated)
 *  - Custom events (see trackEvent below)
 *
 * What it does NOT track:
 *  - Individual users, IP addresses, or cookies
 */

const DOMAIN = process.env["NEXT_PUBLIC_PLAUSIBLE_DOMAIN"];

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string | number | boolean> }) => void;
  }
}

/**
 * Track a custom event. No-op in development or when Plausible is not configured.
 * Safe to call server-side (checks for window).
 */
export function trackEvent(
  event: string,
  props?: Record<string, string | number | boolean>,
): void {
  if (!DOMAIN || typeof window === "undefined") return;
  window.plausible?.(event, props ? { props } : undefined);
}

/**
 * Returns the Plausible domain for use in the script tag, or null
 * if analytics is not configured.
 */
export function getPlausibleDomain(): string | null {
  return DOMAIN ?? null;
}
