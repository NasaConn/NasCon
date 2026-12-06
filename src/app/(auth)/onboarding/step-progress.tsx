import { cn } from "@/lib/utils/cn";

const STEPS = [
  { n: 1, label: "You" },
  { n: 2, label: "Campus" },
  { n: 3, label: "Intent" },
  { n: 4, label: "About" },
  { n: 5, label: "Photos" },
  { n: 6, label: "Preview" },
] as const;

export function StepProgress({ current }: { current: number }) {
  return (
    <nav aria-label="Onboarding progress" className="mb-8 w-full">
      {/* Mobile: compact dots */}
      <ol className="flex items-center justify-between sm:hidden">
        {STEPS.map((s) => (
          <li key={s.n} className="flex items-center">
            <span
              aria-current={s.n === current ? "step" : undefined}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold border-2",
                s.n < current &&
                  "border-[var(--color-success)] bg-[var(--color-success-muted)] text-[var(--color-success)]",
                s.n === current &&
                  "border-[var(--brand)] bg-[var(--brand-muted)] text-[var(--brand)]",
                s.n > current && "border-[var(--border)] text-[var(--text-muted)]",
              )}
            >
              {s.n < current ? "✓" : s.n}
            </span>
            {s.n < STEPS.length && (
              <span className="mx-1 h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      {/* Desktop: full labels */}
      <ol className="hidden sm:flex items-start">
        {STEPS.map((s) => (
          <li key={s.n} className="flex flex-1 flex-col items-center gap-1.5 last:flex-none">
            <span
              aria-current={s.n === current ? "step" : undefined}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold border-2",
                s.n < current &&
                  "border-[var(--color-success)] bg-[var(--color-success-muted)] text-[var(--color-success)]",
                s.n === current &&
                  "border-[var(--brand)] bg-[var(--brand-muted)] text-[var(--brand)]",
                s.n > current && "border-[var(--border)] text-[var(--text-muted)]",
              )}
            >
              {s.n < current ? "✓" : s.n}
            </span>
            <span
              className={cn(
                "text-[10px] font-medium",
                s.n === current ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]",
              )}
            >
              {s.label}
            </span>
            {s.n < STEPS.length && (
              <span className="sr-only">then</span>
            )}
          </li>
        ))}
      </ol>

      {/* Progress bar */}
      <div
        className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[var(--border)]"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
      >
        <div
          className="h-full rounded-full bg-[var(--brand)] transition-all duration-300"
          style={{ width: `${(current / STEPS.length) * 100}%` }}
        />
      </div>
    </nav>
  );
}
