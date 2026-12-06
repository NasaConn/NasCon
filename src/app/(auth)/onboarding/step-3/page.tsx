import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getInterests, getMyInterestIds, getMyProfile } from "@/actions/profile";
import { OnboardingStep3Form } from "./step-3-form";
import { StepProgress } from "../step-progress";

export const metadata: Metadata = { title: "Your preferences" };

export default async function OnboardingStep3Page() {
  const profile = await getMyProfile();
  if (!profile) redirect("/onboarding/step-1");

  const [interests, selectedIds] = await Promise.all([
    getInterests(),
    getMyInterestIds(),
  ]);

  return (
    <>
      <StepProgress current={3} />
      <OnboardingStep3Form
        interests={interests}
        defaults={{
          connectionType: profile.connection_type ?? "",
          genderPreference: profile.gender_preference ?? "",
          selectedInterestIds: selectedIds,
        }}
      />
    </>
  );
}
