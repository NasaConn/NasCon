"use client";

import React, { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { resolveAppeal } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

export function AppealResolveForm({ appealId }: { appealId: string }) {
  const [state, action] = useActionState(resolveAppeal, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success || state.error) {
      if (state.success) {
        toast.success(state.message);
        router.refresh();
      } else {
        toast.error(state.error);
      }
    }
  }, [state, router]);

  return (
    <form action={action} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="appealId" value={appealId} />
      <FormField id={`note-${appealId}`} label="Resolution note">
        <Textarea
          id={`note-${appealId}`}
          name="note"
          rows={2}
          placeholder="Optional note for the user…"
        />
      </FormField>
      {state.error && (
        <p role="alert" className="text-xs text-[var(--color-error)]">{state.error}</p>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          name="outcome"
          value="upheld"
          variant="primary"
          size="sm"
        >
          Uphold — restore account
        </Button>
        <Button
          type="submit"
          name="outcome"
          value="rejected"
          variant="secondary"
          size="sm"
        >
          Reject appeal
        </Button>
      </div>
    </form>
  );
}
