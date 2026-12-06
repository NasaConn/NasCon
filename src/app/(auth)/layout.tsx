/**
 * Auth layout — sign-up, sign-in, onboarding, verify-email.
 */
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-[var(--bg-page)]">
      {/* Minimal header */}
      <header className="flex h-14 items-center px-6 border-b border-[var(--border)]">
        <Link
          href="/"
          className="text-lg font-bold text-[var(--brand)] tracking-tight hover:text-[var(--brand-hover)] transition-colors"
        >
          NasCon
        </Link>
      </header>

      {/* Centred content area */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
