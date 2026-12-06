"use client";

import React, { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { updateProfile } from "@/actions/profile";
import { AuthCard } from "@/components/auth/auth-card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  GENDERS, GENDER_PREFERENCES, CONNECTION_TYPES, ACADEMIC_LEVELS,
} from "@/lib/config";
import { cn } from "@/lib/utils/cn";
import type { FormState, Institution } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full sm:w-auto" loading={pending} size="lg">
      Save changes
    </Button>
  );
}

export function EditProfileForm({
  institutions,
  departments,
  interests,
  defaults,
}: {
  institutions: Institution[];
  departments: { id: string; name: string }[];
  interests: { id: string; name: string; category: string }[];
  defaults: {
    displayName: string;
    bio: string;
    gender: string;
    genderPreference: string;
    connectionType: string;
    departmentId: string;
    level: string;
    institutionId: string;
    selectedInterestIds: string[];
  };
}) {
  const [state, action] = useActionState(updateProfile, initialState);

  // Refs for select values
  const genderRef = useRef(defaults.gender);
  const genderPrefRef = useRef(defaults.genderPreference);
  const connectionRef = useRef(defaults.connectionType);
  const departmentRef = useRef(defaults.departmentId);
  const levelRef = useRef(defaults.level);

  const [institutionId] = useState(defaults.institutionId);

  const [gender, setGender] = useState(defaults.gender);
  const [genderPreference, setGenderPreference] = useState(defaults.genderPreference);
  const [connectionType, setConnectionType] = useState(defaults.connectionType);
  const [departmentId, setDepartmentId] = useState(defaults.departmentId);
  const [level, setLevel] = useState(defaults.level);
  const [bio, setBio] = useState(defaults.bio);
  const [selected, setSelected] = useState<string[]>(defaults.selectedInterestIds);

  // Show success toast
  React.useEffect(() => {
    if (state.success) toast.success("Profile updated.");
  }, [state]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 10 ? [...prev, id] : prev,
    );
  };

  const actionWithValues = async (formData: FormData) => {
    formData.set("gender", genderRef.current);
    formData.set("genderPreference", genderPrefRef.current);
    formData.set("connectionType", connectionRef.current);
    formData.set("departmentId", departmentRef.current);
    formData.set("level", levelRef.current);
    return action(formData);
  };

  const grouped = interests.reduce<Record<string, typeof interests>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category]!.push(item);
    return acc;
  }, {});

  return (
    <AuthCard>
      <form action={actionWithValues} className="flex flex-col gap-5" noValidate>
        {/* Hidden interest inputs */}
        {selected.map((id) => (
          <input key={id} type="hidden" name="interestIds" value={id} />
        ))}

        <FormField id="displayName" label="Display name" required>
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

        <FormField id="institutionId" label="Institution" required>
          <Select value={institutionId} onValueChange={() => { /* disabled */ }}>
            <SelectTrigger id="institutionId" disabled>
              <SelectValue placeholder="Institution" />
            </SelectTrigger>
            <SelectContent>
              {institutions.map((inst) => (
                <SelectItem key={inst.id} value={inst.id}>
                  {inst.shortName ? `${inst.shortName} — ` : ""}{inst.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-1.5 text-[10px] text-[var(--text-muted)]">
            Institution can&apos;t be changed after registration. Contact support to transfer.
          </p>
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="departmentId" label="Department">
            <Select value={departmentId} onValueChange={(v) => { departmentRef.current = v; setDepartmentId(v); }}>
              <SelectTrigger id="departmentId">
                <SelectValue placeholder="Department (optional)" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="level" label="Academic level">
            <Select value={level} onValueChange={(v) => { levelRef.current = v; setLevel(v); }}>
              <SelectTrigger id="level">
                <SelectValue placeholder="Level (optional)" />
              </SelectTrigger>
              <SelectContent>
                {ACADEMIC_LEVELS.map((l) => (
                  <SelectItem key={l} value={String(l)}>{l} Level</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="gender" label="Gender">
            <Select value={gender} onValueChange={(v) => { genderRef.current = v; setGender(v); }}>
              <SelectTrigger id="gender">
                <SelectValue placeholder="Gender" />
              </SelectTrigger>
              <SelectContent>
                {GENDERS.map((g) => (
                  <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="genderPreference" label="I want to meet">
            <Select value={genderPreference} onValueChange={(v) => { genderPrefRef.current = v; setGenderPreference(v); }}>
              <SelectTrigger id="genderPreference">
                <SelectValue placeholder="Preference" />
              </SelectTrigger>
              <SelectContent>
                {GENDER_PREFERENCES.map((gp) => (
                  <SelectItem key={gp.value} value={gp.value}>{gp.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <FormField id="connectionType" label="Connection type">
          <Select value={connectionType} onValueChange={(v) => { connectionRef.current = v; setConnectionType(v); }}>
            <SelectTrigger id="connectionType">
              <SelectValue placeholder="Connection type" />
            </SelectTrigger>
            <SelectContent>
              {CONNECTION_TYPES.map((ct) => (
                <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="bio" label="Bio">
          <Textarea
            id="bio"
            name="bio"
            rows={4}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell people what makes you interesting..."
          />
          <div className="flex justify-end">
            <span className="text-[10px] text-[var(--text-muted)]">{bio.length}/300</span>
          </div>
        </FormField>

        {/* Interests */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              Interests <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </p>
            <span className="text-xs text-[var(--text-muted)]">{selected.length}/10</span>
          </div>
          <div className="flex flex-col gap-4 max-h-72 overflow-y-auto pr-1">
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

        {state.error && (
          <div role="alert" className="rounded-[var(--radius-lg)] border border-[rgba(248,113,113,0.2)] bg-[var(--color-error-muted)] px-4 py-3 text-sm text-[var(--color-error)]">
            {state.error}
          </div>
        )}

        <SubmitButton />
      </form>
    </AuthCard>
  );
}
