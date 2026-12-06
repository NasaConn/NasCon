import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Renders as a circle (for avatars) */
  circle?: boolean;
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ circle, width, height, className, style, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "skeleton",
        circle ? "rounded-full" : "rounded-[var(--radius-md)]",
        className,
      )}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        ...style,
      }}
      aria-hidden="true"
      {...props}
    />
  );
}

// ─── Composite skeletons ──────────────────────────────────────────────────────

export function SkeletonProfileCard() {
  return (
    <div className="rounded-[var(--radius-2xl)] bg-[var(--bg-card)] border border-[var(--border)] overflow-hidden">
      <Skeleton height={200} className="rounded-none w-full" />
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Skeleton circle width={40} height={40} />
          <div className="flex flex-col gap-1.5 flex-1">
            <Skeleton height={14} width="60%" />
            <Skeleton height={12} width="40%" />
          </div>
        </div>
        <Skeleton height={12} />
        <Skeleton height={12} width="80%" />
        <div className="flex gap-2 mt-1">
          <Skeleton height={24} width={64} className="rounded-full" />
          <Skeleton height={24} width={64} className="rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton circle width={44} height={44} />
          <div className="flex flex-col gap-1.5 flex-1">
            <Skeleton height={14} width="50%" />
            <Skeleton height={12} width="30%" />
          </div>
        </div>
      ))}
    </div>
  );
}
