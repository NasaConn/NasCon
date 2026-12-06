import type { Metadata } from "next";
import { DeleteAccountForm } from "./delete-account-form";

export const metadata: Metadata = { title: "Account settings" };

export default function AccountSettingsPage() {
  return (
    <div className="max-w-lg flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Account settings</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Manage your account.</p>
      </div>

      {/* Danger zone */}
      <section aria-labelledby="danger-heading">
        <div className="rounded-[var(--radius-2xl)] border border-[rgba(248,113,113,0.2)] bg-[var(--color-error-muted)] p-6">
          <h2
            id="danger-heading"
            className="text-sm font-semibold text-[var(--color-error)] mb-1"
          >
            Danger zone
          </h2>
          <p className="text-sm text-[var(--text-muted)] mb-4">
            Deleting your account is permanent and irreversible. All your data —
            profile, photos, matches, and messages — will be removed immediately.
          </p>
          <DeleteAccountForm />
        </div>
      </section>
    </div>
  );
}
