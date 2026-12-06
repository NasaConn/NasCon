import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

const sizes = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-base",
  xl: "h-24 w-24 text-xl",
  "2xl": "h-32 w-32 text-2xl",
} as const;

const ringColors = {
  coral:  "ring-2 ring-[var(--brand)] ring-offset-2 ring-offset-[var(--bg-page)]",
  violet: "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-page)]",
  verified:
    "ring-2 ring-[var(--color-success)] ring-offset-2 ring-offset-[var(--bg-page)]",
  none: "",
} as const;

export interface AvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: keyof typeof sizes;
  ring?: keyof typeof ringColors;
  /** Show a small verified checkmark badge */
  verified?: boolean;
  className?: string;
}

/** Derive 1–2 capital initials from a display name */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.[0] ?? "?").toUpperCase();
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
}

/** Deterministic background colour from a name */
function getAvatarBg(name: string): string {
  const palette = [
    "#7c3aed", "#db2777", "#0891b2", "#059669",
    "#d97706", "#dc2626", "#7c3aed", "#4f46e5",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length] ?? "#7c3aed";
}

export function Avatar({
  src,
  alt,
  name = "",
  size = "md",
  ring = "none",
  verified = false,
  className,
}: AvatarProps) {
  const initials = getInitials(name || "?");
  const bgColor = getAvatarBg(name || "?");

  return (
    <div className={cn("relative shrink-0 inline-block", className)}>
      <div
        className={cn(
          "overflow-hidden rounded-full flex items-center justify-center font-semibold",
          "text-[var(--color-ink-0)] select-none",
          sizes[size],
          ring !== "none" ? ringColors[ring] : ringColors.none,
        )}
        style={{ backgroundColor: src ? undefined : bgColor }}
        aria-label={alt ?? name}
        role="img"
      >
        {src ? (
          <Image
            src={src}
            alt={alt ?? name}
            fill
            className="object-cover"
            sizes="128px"
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>

      {verified && (
        <span
          className={cn(
            "absolute bottom-0 right-0 flex items-center justify-center",
            "rounded-full bg-[var(--color-success)] border-2 border-[var(--bg-page)]",
            size === "xs" || size === "sm" ? "h-3 w-3" : "h-4 w-4",
          )}
          aria-label="Verified"
          title="Face verified"
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            className="h-2 w-2 text-[var(--color-graphite-900)]"
            aria-hidden="true"
          >
            <path
              d="M2 6l2.5 2.5L10 3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </div>
  );
}
