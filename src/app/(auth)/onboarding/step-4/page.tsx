import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyProfile, getMySettings } from "@/actions/profile";
import { OnboardingStep4Form } from "./step-4-form";
import { StepProgress } from "../step-progress";

export const metadata: Metadata = { title: "About you" };

export default async function OnboardingStep4Page() {
  const profile = await getMyProfile();
  if (!profile) redirect("/onboarding/step-1");

  const settings = await getMySettings();

  return (
    <>
      <StepProgress current={4} />
      <OnboardingStep4Form
        defaults={{
          bio: profile.bio ?? "",
          emailNotifications: settings?.email_notifications ?? true,
          pushNotifications: settings?.push_notifications ?? true,
        }}
      />
    </>
  );
}
