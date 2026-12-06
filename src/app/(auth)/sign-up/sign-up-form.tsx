"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { signUp } from "@/actions/auth";
import { AuthCard, AuthCardHeader, AuthFormError, AuthFormSuccess } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/types/app";
import { MIN_AGE } from "@/lib/config";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Create account
    </Button>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState(signUp, initialState);

  if (state.success) {
    return (
      <AuthCard>
        <AuthCardHeader
          title="Check your inbox"
          description={`We sent a verification link to ${state.message ?? "your email"}. Click it to activate your account.`}
        />
        <AuthFormSuccess message="Verification email sent. Check your spam folder if you don't see it." />
        <p className="mt-4 text-center text-sm text-[var(--text-muted)]">
          Didn&apos;t receive it?{" "}
          <Link
            href={`/verify-email?email=${encodeURIComponent(state.message ?? "")}`}
            className="text-[var(--brand)] hover:underline"
          >
            Resend email
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthCardHeader
        title="Create your account"
        description="Join NasCon — connect with students at your campus."
      />

      <form action={action} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-2 gap-4">
          <FormField id="firstName" label="First name" required>
            <Input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="Amara"
              required
            />
          </FormField>
          <FormField id="displayName" label="Display name" required>
            <Input
              id="displayName"
              name="displayName"
              type="text"
              autoComplete="nickname"
              placeholder="amara_n"
              required
            />
          </FormField>
        </div>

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

        <FormField
          id="dateOfBirth"
          label="Date of birth"
          required
          hint={`You must be ${MIN_AGE} or older to register.`}
        >
          <Input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            required
            max={new Date(
              new Date().setFullYear(new Date().getFullYear() - MIN_AGE),
            )
              .toISOString()
              .split("T")[0]}
          />
        </FormField>

        <FormField
          id="password"
          label="Password"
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

        <FormField id="confirmPassword" label="Confirm password" required>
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

      <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-[var(--brand)] hover:underline">
          Sign in
        </Link>
      </p>

      <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
        By registering you agree to our{" "}
        <a href="/terms" className="underline hover:text-[var(--text-secondary)]">Terms</a>{" "}
        and{" "}
        <a href="/privacy" className="underline hover:text-[var(--text-secondary)]">Privacy Policy</a>.
      </p>
    </AuthCard>
  );
}
