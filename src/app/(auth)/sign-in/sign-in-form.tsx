"use client";

import React, { useActionState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom";
import { signIn } from "@/actions/auth";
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
      Sign in
    </Button>
  );
}

export function SignInForm() {
  const [state, action] = useActionState(signIn, initialState);
  const searchParams = useSearchParams();
  const message = searchParams.get("message");
  const error   = searchParams.get("error");

  useEffect(() => {
    if (!state.success && state.error) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [state]);

  return (
    <AuthCard>
      <AuthCardHeader
        title="Welcome back"
        description="Sign in to your NasCon account."
      />

      {message === "password-updated" && (
        <AuthFormSuccess message="Password updated. Sign in with your new password." />
      )}
      {error === "verification-failed" && (
        <AuthFormError message="Email verification failed. Please try again or request a new link." />
      )}

      <form action={action} className="flex flex-col gap-4 mt-4" noValidate>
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

        <FormField id="password" label="Password" required>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
          />
        </FormField>

        <div className="flex justify-end -mt-1">
          <Link
            href="/forgot-password"
            className="text-xs text-[var(--text-muted)] hover:text-[var(--brand)] transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />
      </form>

      <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="font-medium text-[var(--brand)] hover:underline">
          Create one
        </Link>
      </p>
    </AuthCard>
  );
}
