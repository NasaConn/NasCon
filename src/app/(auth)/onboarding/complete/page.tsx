import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Setup complete" };

export default function OnboardingCompletePage() {
  return (
    <AuthCard className="text-center">
      <div className="flex flex-col items-center gap-5 py-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-success-muted)] border border-[rgba(74,222,128,0.3)]">
          <CheckCircle2 className="h-10 w-10 text-[var(--color-success)]" aria-hidden="true" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            You&apos;re all set! 🎉
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
            Your profile is live at your institution. Discover other students,
            express interest, and start making real campus connections.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-[var(--brand-muted)] px-4 py-2 text-xs font-medium text-[var(--brand)]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Face verification available in settings
        </div>

        <Link href="/discover" className="w-full">
          <Button className="w-full" size="lg">
            Start discovering
          </Button>
        </Link>

        <Link href="/profile/edit" className="w-full">
          <Button variant="secondary" className="w-full">
            Edit my profile
          </Button>
        </Link>
      </div>
    </AuthCard>
  );
}
