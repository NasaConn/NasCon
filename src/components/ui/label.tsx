import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function Label({ required, className, children, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        "block text-sm font-medium text-[var(--text-secondary)] mb-1.5",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
