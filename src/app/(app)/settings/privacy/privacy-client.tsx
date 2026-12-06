"use client";

import React, { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, Eye, EyeOff, Pause, Play } from "lucide-react";
import { savePrivacySettings } from "@/actions/settings";
import { unblockUser } from "@/actions/safety";
import type { MySettings } from "@/actions/settings";
import type { BlockedUser } from "@/actions/safety";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

const VISIBILITY_OPTIONS = [
  {
    value: "everyone" as const,
    icon: Eye,
    title: "Everyone",
    desc: "Your profile appears in discovery for students at your institution.",
  },
  {
    value: "matches_only" as const,
    icon: EyeOff,
    title: "Matches only",
    desc: "Only people you have already matched with can view your profile.",
  },
  {
    value: "hidden" as const,
    icon: EyeOff,
    title: "Hidden",
    desc: "Your profile is completely invisible in discovery.",
  },
];

export function PrivacyClient({
  initial,
  blocked,
}: {
  initial: MySettings;
  blocked: BlockedUser[];
}) {
  const [state, action] = useActionState(savePrivacySettings, initialState);
  const [visibility, setVisibility] = useState(initial.profileVisibility);
  const [discover, setDiscover] = useState(initial.showInDiscover);
  const [blockedUsers, setBlockedUsers] = useState(blocked);

  useEffect(() => {
    if (state.success) toast.success(state.message);
    else if (state.error) toast.error(state.error);
  }, [state]);

  const handleUnblock = async (userId: string) => {
    const fd = new FormData();
    fd.set("blockedId", userId);
    const result = await unblockUser(initialState, fd);
    if (result.success) {
      setBlockedUsers((prev) => prev.filter((b) => b.id !== userId));
      toast.success("User unblocked.");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <form action={action} className="flex flex-col gap-5">
      {/* ── Pause discovery ─────────────────────────────────────────── */}
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--brand-muted)]">
              {discover
                ? <Play className="h-4.5 w-4.5 text-[var(--brand)]" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }} />
                : <Pause className="h-4.5 w-4.5 text-[var(--brand)]" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }} />}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Appear in discovery
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)] leading-relaxed max-w-sm">
                Pause without deleting anything. Your profile is hidden from
                the discovery feed, but you keep all matches, conversations,
                and photos. Turn it back on anytime.
              </p>
            </div>
          </div>

          <label className="relative inline-flex cursor-pointer shrink-0 mt-1">
            <input
              type="checkbox"
              name="showInDiscover"
              checked={discover}
              onChange={(e) => setDiscover(e.target.checked)}
              className="peer sr-only"
              aria-label="Appear in discovery"
            />
            <span
              className={cn(
                "h-6 w-11 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--brand)]",
                discover ? "bg-[var(--brand)]" : "bg-[var(--border-strong)]",
              )}
            />
            <span
              className={cn(
                "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                discover && "translate-x-5",
              )}
            />
          </label>
        </div>
      </Card>

      {/* ── Profile visibility ───────────────────────────────────────── */}
      <Card className="p-5">
        <h2 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">
          Who can see your profile
        </h2>
        <p className="mb-4 text-xs text-[var(--text-muted)]">
          Applies to browsing and search, independent of the discovery pause
          above.
        </p>
        <input type="hidden" name="profileVisibility" value={visibility} />
        <div className="flex flex-col gap-2">
          {VISIBILITY_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = visibility === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setVisibility(opt.value)}
                aria-pressed={selected}
                className={cn(
                  "flex items-start gap-3 rounded-[var(--radius-lg)] border p-3.5 text-left transition-all",
                  selected
                    ? "border-[var(--border-brand)] bg-[var(--brand-muted)]"
                    : "border-[var(--border)] hover:border-[var(--border-strong)]",
                )}
              >
                <Icon
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    selected ? "text-[var(--brand)]" : "text-[var(--text-muted)]",
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className={cn(
                    "text-sm font-medium",
                    selected ? "text-[var(--brand)]" : "text-[var(--text-primary)]",
                  )}>
                    {opt.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* ── Save ──────────────────────────────────────────────────────── */}
      {state.error && (
        <p role="alert" className="text-sm text-[var(--color-error)]">{state.error}</p>
      )}
      <Button type="submit" size="lg" className="w-full">
        Save privacy settings
      </Button>

      {/* ── Blocked accounts ─────────────────────────────────────────── */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-1">
          <Ban className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Blocked accounts
          </h2>
        </div>
        <p className="mb-4 text-xs text-[var(--text-muted)]">
          Blocked people can&apos;t see your profile or message you.
        </p>

        {blockedUsers.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4 text-center">
            You haven&apos;t blocked anyone.
          </p>
        ) : (
          <ul className="flex flex-col gap-3" role="list">
            {blockedUsers.map((b) => (
              <li key={b.id} className="flex items-center gap-3">
                <Avatar src={b.primaryPhotoUrl} name={b.displayName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {b.displayName}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleUnblock(b.id)}
                >
                  Unblock
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </form>
  );
}
