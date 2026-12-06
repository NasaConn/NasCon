"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { forgotPassword } from "@/actions/auth";
import { AuthCard, AuthCardHeader, AuthFormError, AuthFormSuccess } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Send reset link
    </Button>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, initialState);

  if (state.success) {
    return (
      <AuthCard>
        <AuthCardHeader
          title="Check your email"
          description="If an account exists with that email, we've sent a password reset link. It expires in 1 hour."
        />
        <AuthFormSuccess message={state.message ?? "Reset link sent. Check your inbox and spam folder."} />
        <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
          <Link href="/sign-in" className="text-[var(--brand)] hover:underline">
            Back to sign in
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthCardHeader
        title="Forgot your password?"
        description="Enter your email address and we'll send you a reset link."
      />

      <form action={action} className="flex flex-col gap-4" noValidate>
        <FormField id="email" label="Email address" required>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </FormField>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />
      </form>

      <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
        Remember it?{" "}
        <Link href="/sign-in" className="text-[var(--brand)] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
