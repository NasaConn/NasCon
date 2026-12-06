"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom";
import { resendVerification } from "@/actions/auth";
import { AuthCard, AuthCardHeader, AuthFormError, AuthFormSuccess } from "@/components/auth/auth-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="secondary" className="w-full" loading={pending}>
      Resend verification email
    </Button>
  );
}

export function VerifyEmailForm() {
  const [state, action] = useActionState(resendVerification, initialState);
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") ?? "";

  return (
    <AuthCard>
      <div className="mb-6 flex flex-col items-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-2xl)] bg-[var(--brand-muted)] border border-[var(--border-brand)]">
          <Mail className="h-6 w-6 text-[var(--brand)]" aria-hidden="true" />
        </div>
        <AuthCardHeader
          title="Check your inbox"
          description="We sent a verification link to your email address. Click the link to activate your account."
        />
      </div>

      {state.success ? (
        <AuthFormSuccess message={state.message ?? "Verification email resent. Check your inbox and spam folder."} />
      ) : (
        <>
          {state.error && <AuthFormError message={state.error} />}
          <form action={action} className="flex flex-col gap-3 mt-2">
            <input type="hidden" name="email" value={emailParam} />
            {!emailParam && (
              <Input
                name="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            )}
            <SubmitButton />
          </form>
        </>
      )}

      <p className="mt-5 text-center text-sm text-[var(--text-muted)]">
        Wrong email?{" "}
        <Link href="/sign-up" className="text-[var(--brand)] hover:underline">
          Start over
        </Link>
      </p>
    </AuthCard>
  );
}
