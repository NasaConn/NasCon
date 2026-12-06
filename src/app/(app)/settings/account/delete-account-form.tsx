"use client";

import React, { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteAccount } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { AuthFormError } from "@/components/auth/auth-card";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" loading={pending}>
      Permanently delete my account
    </Button>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccount, initialState);
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Delete my account
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            This action is permanent and cannot be undone. All your data will be
            deleted immediately.
          </DialogDescription>
        </DialogHeader>

        <form action={action} className="flex flex-col gap-4 mt-2">
          <div>
            <p className="text-sm text-[var(--text-muted)] mb-2">
              Type <strong className="text-[var(--color-error)]">DELETE</strong> to confirm.
            </p>
            <Input
              name="confirmation"
              type="text"
              placeholder="DELETE"
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          {state.error && <AuthFormError message={state.error} />}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <ConfirmButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
