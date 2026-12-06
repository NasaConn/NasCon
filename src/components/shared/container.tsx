import * as React from "react";
import { cn } from "@/lib/utils/cn";

const maxWidths = {
  sm:   "max-w-screen-sm",   /* 640px */
  md:   "max-w-screen-md",   /* 768px */
  lg:   "max-w-screen-lg",   /* 1024px */
  xl:   "max-w-screen-xl",   /* 1280px */
  "2xl": "max-w-screen-2xl", /* 1536px */
  content: "max-w-2xl",      /* 672px — single-column reading width */
  narrow:  "max-w-lg",       /* 512px — forms, auth */
} as const;

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: keyof typeof maxWidths;
  /** Remove horizontal padding */
  flush?: boolean;
}

export function Container({
  size = "lg",
  flush = false,
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full",
        maxWidths[size],
        !flush && "px-4 sm:px-6 lg:px-8",
        className,
      )}
      {...props}
    />
  );
}
