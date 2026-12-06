import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getFullProfile, getMyPhotos, getPhotoSignedUrl } from "@/actions/photos";
import { StepProgress } from "../step-progress";
import { CompleteForm } from "./complete-form";
import { ProfilePreview } from "@/components/profile/profile-preview";

export const metadata: Metadata = { title: "Preview your profile" };

export default async function OnboardingStep6Page() {
  const full = await getFullProfile();
  if (!full) redirect("/onboarding/step-1");

  const photos = await getMyPhotos();
  const primary = photos.find((p) => p.is_primary) ?? photos[0];
  const primaryPhotoUrl = primary
    ? await getPhotoSignedUrl(primary.storage_path)
    : null;

  return (
    <>
      <StepProgress current={6} />
      <ProfilePreview data={full} photos={photos} primaryPhotoUrl={primaryPhotoUrl} />
      <CompleteForm />
    </>
  );
}
