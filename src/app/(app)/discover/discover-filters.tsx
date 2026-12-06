"use client";

import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CONNECTION_TYPES, GENDER_PREFERENCES, ACADEMIC_LEVELS } from "@/lib/config";
import { cn } from "@/lib/utils/cn";
import type { DiscoverFilters } from "@/actions/discover";
import type { Institution } from "@/types/app";

interface Props {
  current: DiscoverFilters;
  institutions: Institution[];
  departments: { id: string; name: string }[];
  interests: { id: string; name: string; category: string }[];
  _viewerInstitutionId: string;
  onApply: (filters: DiscoverFilters) => void;
  onReset: () => void;
}

export function DiscoverFilters({
  current,
  institutions,
  departments,
  interests,
  _viewerInstitutionId,
  onApply,
  onReset,
}: Props) {
  // Local state for all filter values
  const [scope, setScope] = useState<"own" | "nasarawa">(current.scope ?? "own");
  const [connectionType, setConnectionType] = useState(current.connectionType ?? "");
  const [gender, setGender] = useState(current.gender ?? "");
  const [departmentId, setDepartmentId] = useState(current.departmentId ?? "");
  const [level, setLevel] = useState(current.level ? String(current.level) : "");
  const [interestId, setInterestId] = useState(current.interestId ?? "");
  const [minAge, setMinAge] = useState(current.minAge ? String(current.minAge) : "");
  const [maxAge, setMaxAge] = useState(current.maxAge ? String(current.maxAge) : "");
  const [institutionId, setInstitutionId] = useState(current.institutionId ?? "");

  // Refs for select values (same useRef pattern used across the app)
  const connectionRef  = useRef(current.connectionType ?? "");
  const genderRef      = useRef(current.gender ?? "");
  const departmentRef  = useRef(current.departmentId ?? "");
  const levelRef       = useRef(current.level ? String(current.level) : "");
  const interestRef    = useRef(current.interestId ?? "");
  const institutionRef = useRef(current.institutionId ?? "");

  const grouped = interests.reduce<Record<string, typeof interests>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category]!.push(item);
    return acc;
  }, {});

  const handleApply = () => {
    const f: DiscoverFilters = {
      scope,
      connectionType: connectionRef.current || undefined,
      gender:         genderRef.current || undefined,
      departmentId:   departmentRef.current || undefined,
      level:          levelRef.current ? parseInt(levelRef.current) : undefined,
      interestId:     interestRef.current || undefined,
      minAge:         minAge ? parseInt(minAge) : undefined,
      maxAge:         maxAge ? parseInt(maxAge) : undefined,
      institutionId:
        scope === "nasarawa" && institutionRef.current
          ? institutionRef.current
          : undefined,
    };
    onApply(f);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* ── Campus scope ──────────────────────────────────────────────── */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
          Campus scope
        </p>
        <div className="flex gap-2">
          {(["own", "nasarawa"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={cn(
                "flex-1 rounded-[var(--radius-lg)] border px-3 py-2 text-sm font-medium transition-colors",
                scope === s
                  ? "border-[var(--border-brand)] bg-[var(--brand-muted)] text-[var(--brand)]"
                  : "border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)]",
              )}
            >
              {s === "own" ? "My campus" : "All Nasarawa"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Institution (Nasarawa-wide only) ──────────────────────────── */}
      {scope === "nasarawa" && (
        <FormField id="filter-institution" label="Institution">
          <Select
            value={institutionId}
            onValueChange={(v) => { institutionRef.current = v; setInstitutionId(v); }}
          >
            <SelectTrigger id="filter-institution">
              <SelectValue placeholder="All institutions" />
            </SelectTrigger>
            <SelectContent>
              {institutions.map((inst) => (
                <SelectItem key={inst.id} value={inst.id}>
                  {inst.shortName ?? inst.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      )}

      {/* ── Main filter grid ──────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="filter-connection" label="Connection type">
          <Select value={connectionType} onValueChange={(v) => { connectionRef.current = v; setConnectionType(v); }}>
            <SelectTrigger id="filter-connection">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              {CONNECTION_TYPES.map((ct) => (
                <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="filter-gender" label="Show me">
          <Select value={gender} onValueChange={(v) => { genderRef.current = v; setGender(v); }}>
            <SelectTrigger id="filter-gender">
              <SelectValue placeholder="Everyone" />
            </SelectTrigger>
            <SelectContent>
              {GENDER_PREFERENCES.map((gp) => (
                <SelectItem key={gp.value} value={gp.value}>{gp.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="filter-department" label="Department">
          <Select value={departmentId} onValueChange={(v) => { departmentRef.current = v; setDepartmentId(v); }}>
            <SelectTrigger id="filter-department">
              <SelectValue placeholder="Any department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => (
                <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="filter-level" label="Academic level">
          <Select value={level} onValueChange={(v) => { levelRef.current = v; setLevel(v); }}>
            <SelectTrigger id="filter-level">
              <SelectValue placeholder="Any level" />
            </SelectTrigger>
            <SelectContent>
              {ACADEMIC_LEVELS.map((l) => (
                <SelectItem key={l} value={String(l)}>{l} Level</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField id="filter-min-age" label="Min age">
          <Input
            id="filter-min-age"
            type="number"
            min={18}
            max={60}
            value={minAge}
            onChange={(e) => setMinAge(e.target.value)}
            placeholder="18"
          />
        </FormField>

        <FormField id="filter-max-age" label="Max age">
          <Input
            id="filter-max-age"
            type="number"
            min={18}
            max={60}
            value={maxAge}
            onChange={(e) => setMaxAge(e.target.value)}
            placeholder="35"
          />
        </FormField>
      </div>

      {/* ── Interest filter ───────────────────────────────────────────── */}
      <FormField id="filter-interest" label="Has interest">
        <Select value={interestId} onValueChange={(v) => { interestRef.current = v; setInterestId(v); }}>
          <SelectTrigger id="filter-interest">
            <SelectValue placeholder="Any interest" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(grouped).map(([category, items]) => (
              <React.Fragment key={category}>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </React.Fragment>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      {/* ── Actions ───────────────────────────────────────────────────── */}
      <div className="flex gap-3 pt-1">
        <Button variant="ghost" size="sm" onClick={onReset} className="flex-1">
          Reset
        </Button>
        <Button size="sm" onClick={handleApply} className="flex-1">
          Apply filters
        </Button>
      </div>
    </div>
  );
}
