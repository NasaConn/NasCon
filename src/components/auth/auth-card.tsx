import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function AuthCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-7 shadow-[var(--shadow-lg)] wood-texture-card",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AuthCardHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
        {title}
      </h1>
      {description && (
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">{description}</p>
      )}
    </div>
  );
}

export function AuthDivider({ label = "or" }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3">
      <div className="flex-1 h-px bg-[var(--border)]" />
      <span className="text-xs text-[var(--text-muted)]">{label}</span>
      <div className="flex-1 h-px bg-[var(--border)]" />
    </div>
  );
}

export function AuthFormError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-[var(--radius-lg)] border border-[rgba(248,113,113,0.2)] bg-[var(--color-error-muted)] px-4 py-3 text-sm text-[var(--color-error)]"
    >
      {message}
    </div>
  );
}

export function AuthFormSuccess({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="rounded-[var(--radius-lg)] border border-[rgba(74,222,128,0.2)] bg-[var(--color-success-muted)] px-4 py-3 text-sm text-[var(--color-success)]"
    >
      {message}
    </div>
  );
}
