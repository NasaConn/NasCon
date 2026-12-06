/**
 * Onboarding layout — minimal shell. Each step page renders its own
 * StepProgress indicator so the active step is highlighted correctly.
 */
import Link from "next/link";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-[var(--bg-page)]">
      <header className="flex h-14 items-center justify-between border-b border-[var(--border)] px-6">
        <Link
          href="/"
          className="text-lg font-bold text-[var(--brand)] tracking-tight hover:text-[var(--brand-hover)] transition-colors"
        >
          NasCon
        </Link>
        <span className="text-xs text-[var(--text-muted)]">
          You can close this and continue later
        </span>
      </header>

      <div className="flex flex-1 flex-col items-center px-4 py-10">
        <div className="w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
}
