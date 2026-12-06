import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  /** Left-side icon or adornment */
  startAdornment?: React.ReactNode;
  /** Right-side icon or adornment */
  endAdornment?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ error, startAdornment, endAdornment, className, ...props }, ref) => {
    const hasAdornment = startAdornment ?? endAdornment;

    if (hasAdornment) {
      return (
        <div className="relative flex items-center">
          {startAdornment && (
            <span className="pointer-events-none absolute left-3 flex items-center text-[var(--text-muted)]">
              {startAdornment}
            </span>
          )}
          <input
            ref={ref}
            className={cn(
              inputBase,
              error ? inputError : inputNormal,
              startAdornment && "pl-10",
              endAdornment && "pr-10",
              className,
            )}
            aria-invalid={error}
            {...props}
          />
          {endAdornment && (
            <span className="absolute right-3 flex items-center text-[var(--text-muted)]">
              {endAdornment}
            </span>
          )}
        </div>
      );
    }

    return (
      <input
        ref={ref}
        className={cn(inputBase, error ? inputError : inputNormal, className)}
        aria-invalid={error}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

// ─── Styles ──────────────────────────────────────────────────────────────────

const inputBase =
  "w-full rounded-[var(--radius-lg)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm " +
  "text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] " +
  "transition-all duration-150 outline-none " +
  "disabled:opacity-40 disabled:cursor-not-allowed";

const inputNormal =
  "border border-[var(--border)] hover:border-[var(--border-strong)] " +
  "focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--brand)]/20";

const inputError =
  "border border-[var(--color-error)] focus:border-[var(--color-error)] " +
  "focus:ring-2 focus:ring-[var(--color-error)]/20";
