"use client";

import * as React from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils/cn";

export const Tabs = RadixTabs.Root;

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.List>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.List>
>(({ className, ...props }, ref) => (
  <RadixTabs.List
    ref={ref}
    className={cn(
      "inline-flex items-center gap-1 rounded-[var(--radius-xl)]",
      "bg-[var(--bg-elevated)] border border-[var(--border)] p-1",
      className,
    )}
    {...props}
  />
));
TabsList.displayName = RadixTabs.List.displayName;

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.Trigger>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Trigger>
>(({ className, ...props }, ref) => (
  <RadixTabs.Trigger
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap",
      "rounded-[var(--radius-lg)] px-4 py-2 text-sm font-medium",
      "text-[var(--text-muted)] transition-all duration-150 cursor-pointer",
      "hover:text-[var(--text-secondary)]",
      "focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]",
      "disabled:pointer-events-none disabled:opacity-40",
      "data-[state=active]:bg-[var(--bg-card)] data-[state=active]:text-[var(--text-primary)]",
      "data-[state=active]:shadow-[var(--shadow-xs)]",
      "data-[state=active]:animate-fade-in",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = RadixTabs.Trigger.displayName;

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.Content>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(({ className, ...props }, ref) => (
  <RadixTabs.Content
    ref={ref}
    className={cn(
      "mt-4 focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]",
      "data-[state=active]:animate-fade-up",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = RadixTabs.Content.displayName;
