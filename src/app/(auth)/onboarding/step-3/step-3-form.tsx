"use client";

import React, { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { saveOnboardingStep3 } from "@/actions/profile";
import { AuthCard, AuthCardHeader, AuthFormError } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CONNECTION_TYPES, GENDER_PREFERENCES } from "@/lib/config";
import { cn } from "@/lib/utils/cn";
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

export function OnboardingStep3Form({
  interests,
  defaults,
}: {
  interests: { id: string; name: string; category: string }[];
  defaults: {
    connectionType: string;
    genderPreference: string;
    selectedInterestIds: string[];
  };
}) {
  const [state, action] = useActionState(saveOnboardingStep3, initialState);

  const connectionRef = useRef(defaults.connectionType);
  const genderPrefRef = useRef(defaults.genderPreference);
  const [connectionType, setConnectionType] = useState(defaults.connectionType);
  const [genderPreference, setGenderPreference] = useState(defaults.genderPreference);
  const [selected, setSelected] = useState<string[]>(defaults.selectedInterestIds);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 10 ? [...prev, id] : prev,
    );
  };

  const actionWithValues = async (formData: FormData) => {
    formData.set("connectionType", connectionRef.current);
    formData.set("genderPreference", genderPrefRef.current);
    return action(formData);
  };

  const grouped = interests.reduce<Record<string, typeof interests>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category]!.push(item);
    return acc;
  }, {});

  return (
    <AuthCard>
      <AuthCardHeader
        title="What are you here for?"
        description="Step 3 of 6 — your intentions, who you want to meet, and your interests."
      />

      <form action={actionWithValues} className="flex flex-col gap-6" noValidate>
        {/* Hidden interest inputs */}
        {selected.map((id) => (
          <input key={id} type="hidden" name="interestIds" value={id} />
        ))}

        <FormField id="connectionType" label="Connection type" required
          hint="You can change this anytime.">
          <Select value={connectionType} onValueChange={(v) => { connectionRef.current = v; setConnectionType(v); }}>
            <SelectTrigger id="connectionType">
              <SelectValue placeholder="Select what you're looking for" />
            </SelectTrigger>
            <SelectContent>
              {CONNECTION_TYPES.map((ct) => (
                <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="genderPreference" label="I want to meet" required>
          <Select value={genderPreference} onValueChange={(v) => { genderPrefRef.current = v; setGenderPreference(v); }}>
            <SelectTrigger id="genderPreference">
              <SelectValue placeholder="Select preference" />
            </SelectTrigger>
            <SelectContent>
              {GENDER_PREFERENCES.map((gp) => (
                <SelectItem key={gp.value} value={gp.value}>{gp.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              Interests <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </p>
            <span className="text-xs text-[var(--text-muted)]">{selected.length}/10</span>
          </div>
          <div className="flex flex-col gap-4 max-h-64 overflow-y-auto pr-1">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2 capitalize">
                  {category}
                </p>
                <div className="flex flex-wrap gap-2">
                  {items.map((item) => {
                    const isSelected = selected.includes(item.id);
                    return (
                      <button key={item.id} type="button" onClick={() => toggle(item.id)}
                        aria-pressed={isSelected}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                          isSelected
                            ? "bg-[var(--brand-muted)] border-[var(--border-brand)] text-[var(--brand)]"
                            : "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]",
                          selected.length >= 10 && !isSelected && "opacity-40 cursor-not-allowed",
                        )}>
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {state.error && <AuthFormError message={state.error} />}

        <SubmitButton />

        <Link href="/onboarding/step-2"
          className="text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
          ← Go back
        </Link>
      </form>
    </AuthCard>
  );
}
