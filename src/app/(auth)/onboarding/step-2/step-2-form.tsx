"use client";

import React, { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { saveOnboardingStep2 } from "@/actions/profile";
import { AuthCard, AuthCardHeader, AuthFormError } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ACADEMIC_LEVELS } from "@/lib/config";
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

export function OnboardingStep2Form({
  departments,
  defaults,
}: {
  departments: { id: string; name: string }[];
  defaults: { departmentId: string; level: string };
}) {
  const [state, action] = useActionState(saveOnboardingStep2, initialState);

  const departmentIdRef = useRef(defaults.departmentId);
  const levelRef = useRef(defaults.level);
  const [departmentId, setDepartmentId] = useState(defaults.departmentId);
  const [level, setLevel] = useState(defaults.level);

  const actionWithValues = async (formData: FormData) => {
    formData.set("departmentId", departmentIdRef.current);
    formData.set("level", levelRef.current);
    return action(formData);
  };

  return (
    <AuthCard>
      <AuthCardHeader
        title="Your campus details"
        description="Step 2 of 6 — your department and level. Both optional, but they help you find study partners."
      />

      <form action={actionWithValues} className="flex flex-col gap-5" noValidate>
        <FormField id="departmentId" label="Department / course" hint="Optional.">
          <Select value={departmentId} onValueChange={(v) => { departmentIdRef.current = v; setDepartmentId(v); }}>
            <SelectTrigger id="departmentId">
              <SelectValue placeholder="Select your department (optional)" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="level" label="Academic level" hint="Optional.">
          <Select value={level} onValueChange={(v) => { levelRef.current = v; setLevel(v); }}>
            <SelectTrigger id="level">
              <SelectValue placeholder="Select your level (optional)" />
            </SelectTrigger>
            <SelectContent>
              {ACADEMIC_LEVELS.map((l) => (
                <SelectItem key={l} value={String(l)}>
                  {l} Level
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />

        <Link href="/onboarding/step-1"
          className="text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
          ← Go back
        </Link>
      </form>
    </AuthCard>
  );
}
