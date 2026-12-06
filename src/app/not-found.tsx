import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center bg-[var(--bg-page)]">
      <span className="text-5xl" aria-hidden="true">🔍</span>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Page not found</h1>
        <p className="text-sm text-[var(--text-muted)] max-w-sm">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex h-10 items-center justify-center rounded-[var(--radius-full)] bg-[var(--brand)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors"
      >
        Go home
      </Link>
    </main>
  );
}
