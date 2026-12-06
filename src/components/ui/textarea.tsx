import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, className, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={props.rows ?? 4}
      className={cn(
        "w-full resize-y rounded-[var(--radius-lg)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm",
        "text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)]",
        "transition-all duration-150 outline-none",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        error
          ? "border border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-2 focus:ring-[var(--color-error)]/20"
          : "border border-[var(--border)] hover:border-[var(--border-strong)] focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--brand)]/20",
        className,
      )}
      aria-invalid={error}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
