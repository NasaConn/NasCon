/**
 * Provider registry — the single place the app decides which
 * verification provider is active. Adding a provider means
 * writing an adapter and registering it here; nothing else
 * in the app changes.
 */
import type { FaceVerifyProviderAdapter } from "./provider";
import { SmileIdentityAdapter } from "./smile-identity";
import { BytidAdapter } from "./bytid";

const PROVIDERS: FaceVerifyProviderAdapter[] = [
  new SmileIdentityAdapter(),
  new BytidAdapter(),
];

/** Preferred provider order. First configured provider wins. */
const PREFERENCE = ["smile_identity", "bytid"];

/**
 * Returns the active provider, or null if none is configured.
 * Never fakes a provider — null means the app shows its
 * "verification unavailable" state.
 */
export function getVerificationProvider(): FaceVerifyProviderAdapter | null {
  for (const key of PREFERENCE) {
    const provider = PROVIDERS.find((p) => p.key === key);
    if (provider?.isConfigured()) return provider;
  }
  return null;
}

/** All known providers with their configured state, for UI display. */
export function listProviders(): Array<{
  key: string;
  label: string;
  configured: boolean;
}> {
  return PROVIDERS.map((p) => ({
    key: p.key,
    label: p.label,
    configured: p.isConfigured(),
  }));
}
