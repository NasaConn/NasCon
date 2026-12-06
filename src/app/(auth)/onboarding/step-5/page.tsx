import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMyProfile } from "@/actions/profile";
import { StepProgress } from "../step-progress";
import { PhotoManager } from "@/components/profile/photo-manager";
import { AuthCard, AuthCardHeader } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your photos" };

export default async function OnboardingStep5Page() {
  const profile = await getMyProfile();
  if (!profile) redirect("/onboarding/step-1");

  return (
    <>
      <StepProgress current={5} />
      <AuthCard>
        <AuthCardHeader
          title="Add your photos"
          description="Step 5 of 6 — profiles with photos get far more attention. Add at least one."
        />

        <PhotoManager />

        <div className="mt-6 flex flex-col gap-3">
          <Link href="/onboarding/step-6" className="w-full">
            <Button className="w-full" size="lg">
              Continue
            </Button>
          </Link>
          <Link href="/onboarding/step-4"
            className="text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
            ← Go back
          </Link>
        </div>
      </AuthCard>
    </>
  );
}
