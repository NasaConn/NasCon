import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyProfile, getDepartments } from "@/actions/profile";
import { OnboardingStep2Form } from "./step-2-form";
import { StepProgress } from "../step-progress";

export const metadata: Metadata = { title: "Your campus details" };

export default async function OnboardingStep2Page() {
  const profile = await getMyProfile();
  if (!profile) redirect("/onboarding/step-1");

  const departments = await getDepartments(profile.institution_id);

  return (
    <>
      <StepProgress current={2} />
      <OnboardingStep2Form
        departments={departments}
        defaults={{
          departmentId: profile.department_id ?? "",
          level: profile.level ? String(profile.level) : "",
        }}
      />
    </>
  );
}
