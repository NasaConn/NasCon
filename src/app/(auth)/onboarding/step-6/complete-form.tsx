"use client";

import React from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { completeOnboarding } from "@/actions/photos";
import { Button } from "@/components/ui/button";

function CompleteButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" loading={pending} size="lg">
      Complete setup
    </Button>
  );
}

export function CompleteForm() {
  return (
    <form action={completeOnboarding} className="mt-6 flex flex-col gap-3">
      <CompleteButton />
      <Link href="/onboarding/step-5"
        className="text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
        ← Go back
      </Link>
    </form>
  );
}
