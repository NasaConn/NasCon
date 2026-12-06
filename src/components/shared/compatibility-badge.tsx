import type { CompatibilityResult } from "@/lib/matching/compatibility";
import { cn } from "@/lib/utils/cn";

export function CompatibilityBadge({ result }: { result: CompatibilityResult }) {
  const styles = {
    high:   "bg-[var(--color-success-muted)] border-[rgba(74,222,128,0.2)] text-[var(--color-success)]",
    medium: "bg-[var(--brand-muted)] border-[var(--border-brand)] text-[var(--brand)]",
    low:    "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0",
        styles[result.tier],
      )}
      title={`Compatibility: ${result.label}`}
    >
      {result.label}
    </span>
  );
}
