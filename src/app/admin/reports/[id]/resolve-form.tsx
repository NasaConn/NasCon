"use client";

import React, { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { resolveReport } from "@/actions/admin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function ActionButton({
  label, value, variant,
}: { label: string; value: string; variant: "primary" | "secondary" | "destructive" | "ghost" }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" name="action" value={value} variant={variant} disabled={pending} loading={pending && false}>
      {label}
    </Button>
  );
}

export function ResolveForm({
  reportId,
  reportedId,
}: {
  reportId: string;
  reportedId: string;
}) {
  const [state, action] = useActionState(resolveReport, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(state.message);
      router.push("/admin/reports");
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, router]);

  return (
    <form action={action} className="flex flex-col gap-4">
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
          Resolve this report
        </h2>

        <input type="hidden" name="reportId" value={reportId} />
        <input type="hidden" name="reportedId" value={reportedId} />

        <FormField
          id="notes"
          label="Moderation notes"
          hint="Recorded in the audit log. Explain the decision for future reference."
        >
          <Textarea id="notes" name="notes" rows={3} placeholder="Decision rationale…" />
        </FormField>

        {state.error && (
          <p role="alert" className="text-sm text-[var(--color-error)]">{state.error}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <ActionButton label="Dismiss report" value="dismiss" variant="ghost" />
          <ActionButton label="Warn user only" value="warn" variant="secondary" />
          <ActionButton label="Suspend user" value="suspend" variant="secondary" />
          <ActionButton label="Ban user" value="ban" variant="destructive" />
        </div>
      </Card>
    </form>
  );
}
