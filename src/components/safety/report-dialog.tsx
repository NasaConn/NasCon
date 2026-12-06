"use client";

import React, { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Flag, CheckCircle2 } from "lucide-react";
import { submitReport } from "@/actions/safety";
import { REPORT_REASONS } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils/cn";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" loading={pending} disabled={pending}>
      Submit report
    </Button>
  );
}

interface ReportDialogProps {
  /** The user being reported (owner of the photo / sender of the message). */
  reportedId: string;
  reportedName: string;
  /** What is being reported. */
  targetType?: "profile" | "photo" | "message";
  /** Photo ID or message ID. */
  targetRef?: string;
  /** Snapshot of the reported content (message text / photo caption). */
  contentSnapshot?: string;
  /** Trigger element styling variant. */
  triggerVariant?: "ghost" | "secondary" | "destructive";
  triggerLabel?: string;
  triggerSize?: "sm" | "md";
  className?: string;
}

export function ReportDialog({
  reportedId,
  reportedName,
  targetType = "profile",
  targetRef,
  contentSnapshot,
  triggerVariant = "ghost",
  triggerLabel,
  triggerSize = "sm",
  className,
}: ReportDialogProps) {
  const [state, action] = useActionState(submitReport, initialState);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  const label =
    triggerLabel ??
    (targetType === "message"
      ? "Report message"
      : targetType === "photo"
        ? "Report photo"
        : `Report ${reportedName}`);

  const typeDescription =
    targetType === "message"
      ? "report this message"
      : targetType === "photo"
        ? "report this photo"
        : "report this profile";

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setReason(""); }}>
      <DialogTrigger asChild>
        <Button
          variant={triggerVariant}
          size={triggerSize}
          className={cn("text-[var(--text-muted)]", className)}
          aria-label={label}
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          {triggerSize === "sm" ? label : label}
        </Button>
      </DialogTrigger>

      <DialogContent>
        {state.success ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-success-muted)] border border-[rgba(74,222,128,0.2)]">
              <CheckCircle2 className="h-7 w-7 text-[var(--color-success)]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-base font-semibold text-[var(--text-primary)]">
                Report submitted
              </p>
              <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
                {state.message}
              </p>
            </div>
            <DialogClose asChild>
              <Button variant="secondary" size="sm">Done</Button>
            </DialogClose>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                {targetType === "profile" ? `Report ${reportedName}` : `Report this ${targetType}`}
              </DialogTitle>
              <DialogDescription>
                Tell us why you want to {typeDescription}. Reports are reviewed by
                the NasCon moderation team. The person you report is not told who
                reported them.
              </DialogDescription>
            </DialogHeader>

            <form action={action} className="flex flex-col gap-4 mt-2">
              <input type="hidden" name="reportedId" value={reportedId} />
              <input type="hidden" name="targetType" value={targetType} />
              {targetRef && <input type="hidden" name="targetRef" value={targetRef} />}
              {contentSnapshot && (
                <input type="hidden" name="contentSnapshot" value={contentSnapshot} />
              )}

              {/* Reason selection */}
              <div>
                <p className="mb-2 text-sm font-medium text-[var(--text-secondary)]">
                  Reason <span className="text-[var(--color-error)]">*</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {REPORT_REASONS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setReason(r.value)}
                      aria-pressed={reason === r.value}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                        reason === r.value
                          ? "border-[rgba(248,113,113,0.4)] bg-[var(--color-error-muted)] text-[var(--color-error)]"
                          : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--border-strong)]",
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <input type="hidden" name="reason" value={reason} />
              </div>

              <FormField
                id="report-description"
                label="Additional details"
                hint="Optional — helps our moderators act faster. Max 1000 characters."
              >
                <Textarea
                  id="report-description"
                  name="description"
                  rows={3}
                  maxLength={1000}
                  placeholder="Describe what happened…"
                />
              </FormField>

              {state.error && (
                <p role="alert" className="text-sm text-[var(--color-error)]">
                  {state.error}
                </p>
              )}

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">Cancel</Button>
                </DialogClose>
                <SubmitButton />
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
