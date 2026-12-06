"use client";

import * as React from "react";
import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";

// ─── Root ─────────────────────────────────────────────────────────────────────

export const Select = RadixSelect.Root;
export const SelectGroup = RadixSelect.Group;
export const SelectValue = RadixSelect.Value;

// ─── Trigger ─────────────────────────────────────────────────────────────────

export const SelectTrigger = React.forwardRef<
  React.ComponentRef<typeof RadixSelect.Trigger>,
  React.ComponentPropsWithoutRef<typeof RadixSelect.Trigger> & { error?: boolean }
>(({ className, children, error, ...props }, ref) => (
  <RadixSelect.Trigger
    ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between gap-2 rounded-[var(--radius-lg)]",
      "bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]",
      "transition-all duration-150 outline-none cursor-pointer",
      "disabled:opacity-40 disabled:cursor-not-allowed",
      "data-placeholder:text-[var(--text-placeholder)]",
      error
        ? "border border-[var(--color-error)] focus:ring-2 focus:ring-[var(--color-error)]/20"
        : "border border-[var(--border)] hover:border-[var(--border-strong)] focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--brand)]/20",
      className,
    )}
    {...props}
  >
    {children}
    <RadixSelect.Icon asChild>
      <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
    </RadixSelect.Icon>
  </RadixSelect.Trigger>
));
SelectTrigger.displayName = RadixSelect.Trigger.displayName;

// ─── Content ─────────────────────────────────────────────────────────────────

export const SelectContent = React.forwardRef<
  React.ComponentRef<typeof RadixSelect.Content>,
  React.ComponentPropsWithoutRef<typeof RadixSelect.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
  <RadixSelect.Portal>
    <RadixSelect.Content
      ref={ref}
      position={position}
      sideOffset={6}
      className={cn(
        "relative z-50 min-w-[8rem] overflow-hidden",
        "rounded-[var(--radius-xl)] border border-[var(--border)]",
        "bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]",
        "data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out",
        position === "popper" &&
          "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
        className,
      )}
      {...props}
    >
      <RadixSelect.ScrollUpButton className="flex items-center justify-center py-1 text-[var(--text-muted)]">
        <ChevronUp className="h-4 w-4" />
      </RadixSelect.ScrollUpButton>
      <RadixSelect.Viewport className="p-1.5">
        {children}
      </RadixSelect.Viewport>
      <RadixSelect.ScrollDownButton className="flex items-center justify-center py-1 text-[var(--text-muted)]">
        <ChevronDown className="h-4 w-4" />
      </RadixSelect.ScrollDownButton>
    </RadixSelect.Content>
  </RadixSelect.Portal>
));
SelectContent.displayName = RadixSelect.Content.displayName;

// ─── Item ─────────────────────────────────────────────────────────────────────

export const SelectItem = React.forwardRef<
  React.ComponentRef<typeof RadixSelect.Item>,
  React.ComponentPropsWithoutRef<typeof RadixSelect.Item>
>(({ className, children, ...props }, ref) => (
  <RadixSelect.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-pointer select-none items-center",
      "rounded-[var(--radius-md)] py-2 pl-8 pr-3 text-sm text-[var(--text-secondary)]",
      "outline-none transition-colors",
      "hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]",
      "focus:bg-[var(--brand-muted)] focus:text-[var(--text-primary)]",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center">
      <RadixSelect.ItemIndicator>
        <Check className="h-3.5 w-3.5 text-[var(--brand)]" />
      </RadixSelect.ItemIndicator>
    </span>
    <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
  </RadixSelect.Item>
));
SelectItem.displayName = RadixSelect.Item.displayName;

// ─── Label ────────────────────────────────────────────────────────────────────

export const SelectLabel = React.forwardRef<
  React.ComponentRef<typeof RadixSelect.Label>,
  React.ComponentPropsWithoutRef<typeof RadixSelect.Label>
>(({ className, ...props }, ref) => (
  <RadixSelect.Label
    ref={ref}
    className={cn(
      "py-1.5 pl-8 pr-2 text-xs font-semibold text-[var(--text-muted)] tracking-wider uppercase",
      className,
    )}
    {...props}
  />
));
SelectLabel.displayName = RadixSelect.Label.displayName;

// ─── Separator ───────────────────────────────────────────────────────────────

export const SelectSeparator = React.forwardRef<
  React.ComponentRef<typeof RadixSelect.Separator>,
  React.ComponentPropsWithoutRef<typeof RadixSelect.Separator>
>(({ className, ...props }, ref) => (
  <RadixSelect.Separator
    ref={ref}
    className={cn("my-1.5 h-px bg-[var(--border)]", className)}
    {...props}
  />
));
SelectSeparator.displayName = RadixSelect.Separator.displayName;
