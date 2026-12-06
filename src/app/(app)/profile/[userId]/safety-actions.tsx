"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Ban, ShieldCheck } from "lucide-react";
import { blockUser, unblockUser, isUserBlockedByMe } from "@/actions/safety";
import { ReportDialog } from "@/components/safety/report-dialog";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

export function SafetyActions({
  userId,
  displayName,
}: {
  userId: string;
  displayName: string;
}) {
  const [blocked, setBlocked] = useState(false);

  // Check initial block state
  React.useEffect(() => {
    const t = setTimeout(async () => {
      const result = await isUserBlockedByMe(userId);
      setBlocked(result);
    }, 0);
    return () => clearTimeout(t);
  }, [userId]);

  // Listen for block state changes via toast side effects — simplest is
  // to re-check after any action
  const handleBlockToggle = async () => {
    const fd = new FormData();
    fd.set("blockedId", userId);
    const result = blocked
      ? await unblockUser(initialState, fd)
      : await blockUser(initialState, fd);
    if (result.success) {
      setBlocked(!blocked);
      toast.success(result.message);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <ReportDialog
        reportedId={userId}
        reportedName={displayName}
        targetType="profile"
        triggerVariant="ghost"
        triggerLabel="Report profile"
        triggerSize="sm"
      />

      <button
        type="button"
        onClick={handleBlockToggle}
        className={`inline-flex items-center gap-1.5 rounded-[var(--radius-lg)] px-3 py-1.5 text-xs font-medium transition-colors ${
          blocked
            ? "border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-card)]"
            : "text-[var(--color-error)] hover:bg-[var(--color-error-muted)]"
        }`}
      >
        {blocked ? (
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {blocked ? "Unblock" : "Block user"}
      </button>

      <a
        href="/safety"
        className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] underline"
      >
        Safety guidelines
      </a>
    </div>
  );
}
