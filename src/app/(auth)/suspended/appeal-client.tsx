"use client";

import React, { useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ShieldAlert, Clock, CheckCircle2 } from "lucide-react";
import { submitAppeal, getMyAppeals } from "@/actions/safety";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { signOut } from "@/actions/auth";
import { formatRelativeTime } from "@/lib/utils/formatters";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Submit appeal
    </Button>
  );
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending review",
  in_review: "In review",
  upheld: "Upheld — account restored",
  rejected: "Rejected",
};

export function AppealClient() {
  const [state, action] = useActionState(submitAppeal, initialState);
  const searchParams = useSearchParams();
  const isBan = searchParams.get("type") === "ban";

  const [appeals, setAppeals] = useState<Array<{
    id: string; appealType: string; message: string;
    status: string; resolutionNote: string | null; createdAt: string;
  }>>([]);

  useEffect(() => {
    const t = setTimeout(async () => {
      const result = await getMyAppeals();
      setAppeals(result);
    }, 0);
    return () => clearTimeout(t);
  }, [state]);

  const pendingAppeal = appeals.find((a) => a.status === "pending" || a.status === "in_review");

  return (
    <AuthCard className="max-w-md">
      {/* Status banner */}
      <div className="mb-6 flex flex-col items-center gap-4 text-center">
        <div className={`flex h-14 w-14 items-center justify-center rounded-[var(--radius-2xl)] border ${
          isBan
            ? "bg-[var(--color-error-muted)] border-[rgba(248,113,113,0.3)]"
            : "bg-[var(--color-warning-muted)] border-[rgba(251,191,36,0.3)]"
        }`}>
          <ShieldAlert
            className={`h-7 w-7 ${isBan ? "text-[var(--color-error)]" : "text-[var(--color-warning)]"}`}
            aria-hidden="true"
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            {isBan ? "Your account has been banned" : "Your account is suspended"}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
            {isBan
              ? "This is usually the result of a serious violation of our Community Guidelines. If you believe this was a mistake, you can submit an appeal below."
              : "This is usually the result of a report reviewed by our moderation team. You can submit an appeal below and a moderator will review it within 48 hours."}
          </p>
        </div>
      </div>

      {/* Existing appeals */}
      {appeals.length > 0 && (
        <div className="mb-6 flex flex-col gap-3">
          {appeals.map((a) => (
            <div
              key={a.id}
              className={`rounded-[var(--radius-lg)] border px-4 py-3 ${
                a.status === "upheld"
                  ? "border-[rgba(74,222,128,0.2)] bg-[var(--color-success-muted)]/40"
                  : a.status === "rejected"
                    ? "border-[rgba(248,113,113,0.2)] bg-[var(--color-error-muted)]/40"
                    : "border-[var(--border)] bg-[var(--bg-input)]"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-medium">
                {a.status === "upheld" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                ) : (
                  <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                )}
                <span className="text-[var(--text-secondary)]">
                  {STATUS_LABELS[a.status] ?? a.status}
                </span>
                <span className="text-[var(--text-muted)]">
                  · {formatRelativeTime(a.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                “{a.message.slice(0, 120)}{a.message.length > 120 ? "…" : ""}”
              </p>
              {a.resolutionNote && (
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  Moderator: {a.resolutionNote}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Appeal form — hidden if a pending appeal exists or one was just sent */}
      {pendingAppeal || state.success ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            {state.message ?? "Your appeal is pending review. Please check back within 48 hours."}
          </p>
        </div>
      ) : (
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="appealType" value={isBan ? "ban" : "suspension"} />
          <FormField
            id="appeal-message"
            label="Tell us what happened"
            required
            hint="Be specific — what do you think led to this action? Minimum 20 characters."
          >
            <Textarea
              id="appeal-message"
              name="message"
              rows={4}
              minLength={20}
              maxLength={1000}
              placeholder="I believe my account was suspended because…"
              required
            />
          </FormField>

          {state.error && (
            <p role="alert" className="text-sm text-[var(--color-error)]">
              {state.error}
            </p>
          )}

          <SubmitButton />
        </form>
      )}

      {/* Footer actions */}
      <div className="mt-6 flex items-center justify-between">
        <Link href="/safety" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
          Read the Community Guidelines
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="text-xs text-[var(--text-muted)] hover:text-[var(--color-error)] transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>
    </AuthCard>
  );
}
