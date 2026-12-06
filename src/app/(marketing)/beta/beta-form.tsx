"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const INSTITUTIONS = [
  { value: "imap",       label: "IMAP — Isa Mustapha Agwai Polytechnic" },
  { value: "fulafia",    label: "FULAFIA — Federal University of Lafia" },
  { value: "nsuk",       label: "NSUK — Nasarawa State University, Keffi" },
  { value: "coa-lafia",  label: "COA — College of Agriculture Lafia" },
  { value: "cohst-lafia", label: "COHST — College of Health Sciences Lafia" },
  { value: "cons-lafia", label: "CONS — College of Nursing Sciences Lafia" },
] as const;

export function BetaForm() {
  const [email, setEmail] = useState("");
  const [institution, setInstitution] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !institution) {
      setError("Please fill in both fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/beta/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), institution }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error ?? "Something went wrong. Try again.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Could not connect. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-success-muted)] border border-[rgba(74,222,128,0.3)]">
          <CheckCircle2 className="h-8 w-8 text-[var(--color-success)]" aria-hidden="true" />
        </div>
        <div>
          <p className="text-lg font-bold text-[var(--text-primary)]">
            You&apos;re on the list!
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            We&apos;ll email you at <strong className="text-[var(--text-secondary)]">{email}</strong> when
            your institution goes live. Keep an eye on your inbox.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => { void handleSubmit(e); }}
      className="flex flex-col gap-4 max-w-md"
      noValidate
    >
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your student email address"
        autoComplete="email"
        required
        aria-label="Student email address"
      />

      <Select value={institution} onValueChange={setInstitution}>
        <SelectTrigger aria-label="Your institution">
          <SelectValue placeholder="Select your institution" />
        </SelectTrigger>
        <SelectContent>
          {INSTITUTIONS.map((inst) => (
            <SelectItem key={inst.value} value={inst.value}>
              {inst.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {error && (
        <p role="alert" className="text-sm text-[var(--color-error)]">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" loading={loading}>
        Join the waitlist
      </Button>

      <p className="text-xs text-[var(--text-muted)]">
        We will only use your email to notify you about the beta launch.
        No spam, no third-party sharing. See our{" "}
        <a href="/privacy" className="underline hover:text-[var(--text-secondary)]">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
