"use client";

import React, { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setUserSuspension, setUserBan } from "@/actions/admin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

export function UserActions({
  userId,
  isSuspended,
  isBanned,
}: {
  userId: string;
  isSuspended: boolean;
  isBanned: boolean;
}) {
  const restricted = isSuspended || isBanned;
  const [suspendState, suspendAction] = useActionState(setUserSuspension, initialState);
  const [banState, banAction] = useActionState(setUserBan, initialState);
  const router = useRouter();

  useEffect(() => {
    for (const state of [suspendState, banState]) {
      if (state.success || state.error) {
        if (state.success) {
          toast.success(state.message);
          router.refresh();
        } else {
          toast.error(state.error);
        }
      }
    }
  }, [suspendState, banState, router]);

  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
        Moderation actions
      </h2>

      <form action={suspendAction} className="flex flex-col gap-3 mb-4">
        <input type="hidden" name="userId" value={userId} />
        {!restricted && (
          <FormField id="reason-suspend" label="Reason (required for suspension audit trail)">
            <Textarea id="reason-suspend" name="reason" rows={2} placeholder="Why is this user being suspended?" />
          </FormField>
        )}
        <div className="flex gap-2">
          <Button
            type="submit"
            name="suspend"
            value={restricted ? "false" : "true"}
            variant="secondary"
          >
            {isSuspended ? "Unsuspend" : "Suspend"}
          </Button>
        </div>
        {suspendState.error && (
          <p role="alert" className="text-xs text-[var(--color-error)]">{suspendState.error}</p>
        )}
      </form>

      <form action={banAction} className="flex flex-col gap-3">
        <input type="hidden" name="userId" value={userId} />
        {!restricted && (
          <FormField id="reason-ban" label="Ban reason (recorded in audit log)">
            <Textarea id="reason-ban" name="reason" rows={2} placeholder="Why is this user being banned?" />
          </FormField>
        )}
        <div className="flex gap-2">
          <Button
            type="submit"
            name="ban"
            value={restricted ? "false" : "true"}
            variant={restricted ? "secondary" : "destructive"}
          >
            {isBanned ? "Restore account" : "Ban permanently"}
          </Button>
        </div>
        {banState.error && (
          <p role="alert" className="text-xs text-[var(--color-error)]">{banState.error}</p>
        )}
      </form>

      <p className="mt-3 text-[10px] text-[var(--text-muted)]">
        All actions are recorded in the moderation audit log with your account.
      </p>
    </Card>
  );
}
