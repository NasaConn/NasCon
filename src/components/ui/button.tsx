"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils/cn";
import { Spinner } from "./spinner";

// ─── Variants ────────────────────────────────────────────────────────────────

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-all " +
  "select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] " +
  "active:scale-[0.98]";

const variants = {
  primary:
    "bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] " +
    "shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-glow-caramel)]",
  secondary:
    "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border)] " +
    "hover:bg-[var(--bg-card)] hover:border-[var(--border-strong)]",
  ghost:
    "text-[var(--text-secondary)] hover:bg-[var(--brand-muted)] hover:text-[var(--text-primary)]",
  destructive:
    "bg-[var(--color-error-muted)] text-[var(--color-error)] border border-[rgba(248,113,113,0.2)] " +
    "hover:bg-[rgba(248,113,113,0.2)]",
  outline:
    "border border-[var(--border-brand)] text-[var(--brand)] bg-transparent " +
    "hover:bg-[var(--brand-muted)]",
  accent:
    "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] " +
    "hover:shadow-[var(--shadow-glow-amber)]",
} as const;

const sizes = {
  sm: "h-8 px-3 text-xs rounded-[var(--radius-md)]",
  md: "h-10 px-4 text-sm rounded-[var(--radius-lg)]",
  lg: "h-12 px-6 text-base rounded-[var(--radius-xl)]",
  icon: "h-10 w-10 rounded-[var(--radius-lg)]",
  "icon-sm": "h-8 w-8 rounded-[var(--radius-md)]",
} as const;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  /** Render as a different element (e.g. `<a>`) using Radix Slot */
  asChild?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      asChild = false,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        disabled={disabled ?? loading}
        aria-busy={loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && (
          <Spinner
            size="sm"
            className="text-current opacity-70"
            aria-hidden="true"
          />
        )}
        {children}
      </Comp>
    );
  },
);
Button.displayName = "Button";
