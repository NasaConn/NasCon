import * as React from "react";
import { cn } from "@/lib/utils/cn";

const variants = {
  default:
    "bg-[var(--bg-card)] border border-[var(--border)] rounded-[var(--radius-2xl)]",
  elevated:
    "bg-[var(--bg-elevated)] border border-[var(--border)] rounded-[var(--radius-2xl)] " +
    "shadow-[var(--shadow-md)]",
  interactive:
    "bg-[var(--bg-card)] border border-[var(--border)] rounded-[var(--radius-2xl)] wood-texture-card " +
    "cursor-pointer transition-all duration-[var(--duration-normal)] ease-[var(--ease-organic)] " +
    "hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-lg)] " +
    "hover:-translate-y-1 active:translate-y-0 active:shadow-[var(--shadow-sm)]",
  ghost:
    "rounded-[var(--radius-2xl)] bg-transparent",
} as const;

// ─── Card ─────────────────────────────────────────────────────────────────────

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof variants;
}

export function Card({
  variant = "default",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(variants[variant], className)}
      {...props}
    />
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col gap-1 p-5 pb-0", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-base font-semibold text-[var(--text-primary)] leading-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm text-[var(--text-muted)]", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("p-5", className)}
      {...props}
    />
  );
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center gap-3 p-5 pt-0", className)}
      {...props}
    />
  );
}
