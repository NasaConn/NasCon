"use client";

import React, { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveOnboardingStep1 } from "@/actions/profile";
import { AuthCard, AuthCardHeader, AuthFormError } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { GENDERS } from "@/lib/config";
import type { FormState, Institution } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Continue
    </Button>
  );
}

export function OnboardingStep1Form({
  institutions,
  defaults,
}: {
  institutions: Institution[];
  defaults: { displayName: string; institutionId: string; gender: string };
}) {
  const [state, action] = useActionState(saveOnboardingStep1, initialState);

  const institutionIdRef = useRef(defaults.institutionId);
  const genderRef = useRef(defaults.gender);
  const [institutionId, setInstitutionId] = useState(defaults.institutionId);
  const [gender, setGender] = useState(
    (defaults.gender && GENDERS.some((g) => g.value === defaults.gender))
      ? defaults.gender
      : "",
  );

  const actionWithValues = async (formData: FormData) => {
    formData.set("institutionId", institutionIdRef.current);
    formData.set("gender", genderRef.current);
    return action(formData);
  };

  return (
    <AuthCard>
      <AuthCardHeader
        title="Tell us about yourself"
        description="Step 1 of 6 — your basic identity on NasCon."
      />

      <form action={actionWithValues} className="flex flex-col gap-5" noValidate>
        <FormField
          id="displayName"
          label="Display name"
          required
          hint="This is how others will see you. 2–30 characters."
        >
          <Input
            id="displayName"
            name="displayName"
            type="text"
            defaultValue={defaults.displayName}
            placeholder="e.g. Amara"
            autoComplete="nickname"
            maxLength={30}
            required
          />
        </FormField>

        <FormField id="institutionId" label="Your institution" required>
          <Select value={institutionId} onValueChange={(v) => { institutionIdRef.current = v; setInstitutionId(v); }}>
            <SelectTrigger id="institutionId">
              <SelectValue placeholder="Select your institution" />
            </SelectTrigger>
            <SelectContent>
              {institutions.map((inst) => (
                <SelectItem key={inst.id} value={inst.id}>
                  {inst.shortName ? `${inst.shortName} — ` : ""}{inst.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="gender" label="Gender" required>
          <Select value={gender} onValueChange={(v) => { genderRef.current = v; setGender(v); }}>
            <SelectTrigger id="gender">
              <SelectValue placeholder="Select your gender" />
            </SelectTrigger>
            <SelectContent>
              {GENDERS.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />
      </form>
    </AuthCard>
  );
}
