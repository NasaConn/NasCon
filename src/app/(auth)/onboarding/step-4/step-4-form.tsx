"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { saveOnboardingStep4 } from "@/actions/profile";
import { AuthCard, AuthCardHeader, AuthFormError } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Continue
    </Button>
  );
}

export function OnboardingStep4Form({
  defaults,
}: {
  defaults: {
    bio: string;
    emailNotifications: boolean;
    pushNotifications: boolean;
  };
}) {
  const [state, action] = useActionState(saveOnboardingStep4, initialState);
  const [bio, setBio] = useState(defaults.bio);
  const [email, setEmail] = useState(defaults.emailNotifications);
  const [push, setPush] = useState(defaults.pushNotifications);

  return (
    <AuthCard>
      <AuthCardHeader
        title="About you"
        description="Step 4 of 6 — a short bio and how we should reach you."
      />

      <form action={action} className="flex flex-col gap-5" noValidate>
        <FormField
          id="bio"
          label="Bio"
          hint="Tell people what makes you interesting. Max 300 characters."
        >
          <Textarea
            id="bio"
            name="bio"
            rows={4}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="I'm a 300L CS student who loves chess, afrobeats and terrible puns..."
          />
          <div className="flex justify-end">
            <span className="text-[10px] text-[var(--text-muted)]">
              {bio.length}/300
            </span>
          </div>
        </FormField>

        {/* Communication preferences */}
        <fieldset className="flex flex-col gap-3">
          <legend className="text-sm font-medium text-[var(--text-secondary)] mb-1">
            Communication preferences
          </legend>

          <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-input)] p-3.5">
            <input
              type="checkbox"
              name="emailNotifications"
              checked={email}
              onChange={(e) => setEmail(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
            />
            <span>
              <span className="block text-sm font-medium text-[var(--text-primary)]">
                Email notifications
              </span>
              <span className="block text-xs text-[var(--text-muted)]">
                Get an email when you get a new match or message.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-input)] p-3.5">
            <input
              type="checkbox"
              name="pushNotifications"
              checked={push}
              onChange={(e) => setPush(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
            />
            <span>
              <span className="block text-sm font-medium text-[var(--text-primary)]">
                Push notifications
              </span>
              <span className="block text-xs text-[var(--text-muted)]">
                Real-time alerts on your device.
              </span>
            </span>
          </label>
        </fieldset>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />

        <Link href="/onboarding/step-3"
          className="text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
          ← Go back
        </Link>
      </form>
    </AuthCard>
  );
}
