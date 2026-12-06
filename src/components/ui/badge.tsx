import * as React from "react";
import { cn } from "@/lib/utils/cn";

const variants = {
  default:
    "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border)]",
  primary:
    "bg-[var(--brand-muted)] text-[var(--brand)] border border-[var(--border-brand)]",
  accent:
    "bg-[var(--accent-muted)] text-[var(--accent)] border border-[rgba(139,92,246,0.3)]",
  success:
    "bg-[var(--color-success-muted)] text-[var(--color-success)] border border-[rgba(74,222,128,0.2)]",
  warning:
    "bg-[var(--color-warning-muted)] text-[var(--color-warning)] border border-[rgba(251,191,36,0.2)]",
  error:
    "bg-[var(--color-error-muted)] text-[var(--color-error)] border border-[rgba(248,113,113,0.2)]",
  info:
    "bg-[var(--color-info-muted)] text-[var(--color-info)] border border-[rgba(96,165,250,0.2)]",
  outline:
    "bg-transparent text-[var(--text-secondary)] border border-[var(--border-strong)]",
  verified:
    "bg-[var(--color-success-muted)] text-[var(--color-success)] border border-[rgba(74,222,128,0.2)]",
} as const;

const sizes = {
  sm: "px-2 py-0.5 text-[10px] rounded-[var(--radius-sm)]",
  md: "px-2.5 py-1 text-xs rounded-[var(--radius-md)]",
} as const;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  dot?: boolean;
}

export function Badge({
  variant = "default",
  size = "md",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium tracking-wide whitespace-nowrap",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
