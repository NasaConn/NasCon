"use client";

import * as React from "react";
import * as RadixDropdown from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

// ─── Re-exports ───────────────────────────────────────────────────────────────

export const Dropdown = RadixDropdown.Root;
export const DropdownTrigger = RadixDropdown.Trigger;
export const DropdownGroup = RadixDropdown.Group;
export const DropdownPortal = RadixDropdown.Portal;
export const DropdownSub = RadixDropdown.Sub;
export const DropdownRadioGroup = RadixDropdown.RadioGroup;

// ─── Shared item styles ───────────────────────────────────────────────────────

const itemBase = cn(
  "relative flex cursor-pointer select-none items-center rounded-[var(--radius-md)]",
  "px-3 py-2 text-sm text-[var(--text-secondary)] outline-none transition-colors",
  "hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]",
  "focus:bg-[var(--bg-card)] focus:text-[var(--text-primary)]",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
);

// ─── Content ─────────────────────────────────────────────────────────────────

export const DropdownContent = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.Content>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <RadixDropdown.Portal>
    <RadixDropdown.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[10rem] overflow-hidden p-1.5",
        "rounded-[var(--radius-xl)] border border-[var(--border)]",
        "bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]",
        "data-[state=open]:animate-dropdown-in",
        className,
      )}
      {...props}
    />
  </RadixDropdown.Portal>
));
DropdownContent.displayName = RadixDropdown.Content.displayName;

// ─── Item ─────────────────────────────────────────────────────────────────────

export const DropdownItem = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.Item>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <RadixDropdown.Item
    ref={ref}
    className={cn(itemBase, inset && "pl-8", className)}
    {...props}
  />
));
DropdownItem.displayName = RadixDropdown.Item.displayName;

// ─── Destructive item ─────────────────────────────────────────────────────────

export const DropdownItemDestructive = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.Item>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Item>
>(({ className, ...props }, ref) => (
  <RadixDropdown.Item
    ref={ref}
    className={cn(
      itemBase,
      "text-[var(--color-error)] hover:bg-[var(--color-error-muted)] hover:text-[var(--color-error)]",
      "focus:bg-[var(--color-error-muted)]",
      className,
    )}
    {...props}
  />
));
DropdownItemDestructive.displayName = "DropdownItemDestructive";

// ─── Checkbox item ────────────────────────────────────────────────────────────

export const DropdownCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <RadixDropdown.CheckboxItem
    ref={ref}
    className={cn(itemBase, "pl-8", className)}
    checked={checked}
    {...props}
  >
    <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center">
      <RadixDropdown.ItemIndicator>
        <Check className="h-3.5 w-3.5 text-[var(--brand)]" />
      </RadixDropdown.ItemIndicator>
    </span>
    {children}
  </RadixDropdown.CheckboxItem>
));
DropdownCheckboxItem.displayName = RadixDropdown.CheckboxItem.displayName;

// ─── Radio item ───────────────────────────────────────────────────────────────

export const DropdownRadioItem = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.RadioItem>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.RadioItem>
>(({ className, children, ...props }, ref) => (
  <RadixDropdown.RadioItem
    ref={ref}
    className={cn(itemBase, "pl-8", className)}
    {...props}
  >
    <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center">
      <RadixDropdown.ItemIndicator>
        <Circle className="h-2 w-2 fill-[var(--brand)] text-[var(--brand)]" />
      </RadixDropdown.ItemIndicator>
    </span>
    {children}
  </RadixDropdown.RadioItem>
));
DropdownRadioItem.displayName = RadixDropdown.RadioItem.displayName;

// ─── Label ────────────────────────────────────────────────────────────────────

export const DropdownLabel = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.Label>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Label> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <RadixDropdown.Label
    ref={ref}
    className={cn(
      "px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] tracking-wider uppercase",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
DropdownLabel.displayName = RadixDropdown.Label.displayName;

// ─── Separator ───────────────────────────────────────────────────────────────

export const DropdownSeparator = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.Separator>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.Separator>
>(({ className, ...props }, ref) => (
  <RadixDropdown.Separator
    ref={ref}
    className={cn("my-1.5 h-px bg-[var(--border)]", className)}
    {...props}
  />
));
DropdownSeparator.displayName = RadixDropdown.Separator.displayName;

// ─── Sub trigger / content ────────────────────────────────────────────────────

export const DropdownSubTrigger = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.SubTrigger> & { inset?: boolean }
>(({ className, inset, children, ...props }, ref) => (
  <RadixDropdown.SubTrigger
    ref={ref}
    className={cn(itemBase, inset && "pl-8", "data-[state=open]:bg-[var(--bg-card)]", className)}
    {...props}
  >
    {children}
    <ChevronRight className="ml-auto h-4 w-4 text-[var(--text-muted)]" />
  </RadixDropdown.SubTrigger>
));
DropdownSubTrigger.displayName = RadixDropdown.SubTrigger.displayName;

export const DropdownSubContent = React.forwardRef<
  React.ComponentRef<typeof RadixDropdown.SubContent>,
  React.ComponentPropsWithoutRef<typeof RadixDropdown.SubContent>
>(({ className, ...props }, ref) => (
  <RadixDropdown.SubContent
    ref={ref}
    className={cn(
      "z-50 min-w-[8rem] overflow-hidden p-1.5",
      "rounded-[var(--radius-xl)] border border-[var(--border)]",
      "bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]",
      "data-[state=open]:animate-dropdown-in",
      className,
    )}
    {...props}
  />
));
DropdownSubContent.displayName = RadixDropdown.SubContent.displayName;
