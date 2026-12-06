"use client";

import React, { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { resetPassword } from "@/actions/auth";
import { AuthCard, AuthCardHeader, AuthFormError } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Update password
    </Button>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPassword, initialState);

  return (
    <AuthCard>
      <AuthCardHeader
        title="Set a new password"
        description="Choose a strong password for your NasCon account."
      />

      <form action={action} className="flex flex-col gap-4" noValidate>
        <FormField
          id="password"
          label="New password"
          required
          hint="At least 8 characters, one uppercase letter, one number."
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            required
          />
        </FormField>

        <FormField id="confirmPassword" label="Confirm new password" required>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            required
          />
        </FormField>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />
      </form>
    </AuthCard>
  );
}
