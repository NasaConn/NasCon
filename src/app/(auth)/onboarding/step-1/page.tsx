import type { Metadata } from "next";
import { getInstitutions, getCurrentProfile } from "@/actions/profile";
import { OnboardingStep1Form } from "./step-1-form";
import { StepProgress } from "../step-progress";

export const metadata: Metadata = { title: "Tell us about yourself" };

export default async function OnboardingStep1Page() {
  const [institutions, profile] = await Promise.all([
    getInstitutions(),
    getCurrentProfile(),
  ]);

  return (
    <>
      <StepProgress current={1} />
      <OnboardingStep1Form
        institutions={institutions}
        defaults={{
          displayName: profile?.display_name ?? "",
          institutionId: profile?.institution_id ?? "",
          gender: profile?.gender ?? "",
        }}
      />
    </>
  );
}
