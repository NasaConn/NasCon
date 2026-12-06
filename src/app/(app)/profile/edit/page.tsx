import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getFullProfile, getMyPhotos, getPhotoSignedUrl } from "@/actions/photos";
import {
  getInstitutions,
  getDepartments,
  getInterests,
  getMyInterestIds,
} from "@/actions/profile";
import { EditProfileForm } from "./edit-profile-form";
import { PhotoManager } from "@/components/profile/photo-manager";
import { ProfilePreview } from "@/components/profile/profile-preview";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = { title: "Edit profile" };

export default async function EditProfilePage() {
  const full = await getFullProfile();
  if (!full) redirect("/onboarding/step-1");

  if (!full.profile.onboarding_completed) redirect("/onboarding/step-1");

  const [institutions, interests, selectedIds, photos] = await Promise.all([
    getInstitutions(),
    getInterests(),
    getMyInterestIds(),
    getMyPhotos(),
  ]);

  // Departments for the user's current institution
  const departments = await getDepartments(full.profile.institution_id);

  // Signed URL for the primary photo
  const primary = photos.find((p) => p.is_primary) ?? photos[0];
  const editPrimaryUrl = primary
    ? await getPhotoSignedUrl(primary.storage_path)
    : null;

  return (
    <Container size="content" className="py-6 flex flex-col gap-8">
      <PageHeader title="Edit profile" description="Update your details, photos and preferences." />

      {/* ── Photos ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="photos-heading">
        <h2 id="photos-heading" className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          Photos
        </h2>
        <Card className="p-5">
          <PhotoManager />
        </Card>
      </section>

      {/* ── Details form ─────────────────────────────────────────────────── */}
      <section aria-labelledby="details-heading">
        <h2 id="details-heading" className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          Details
        </h2>
        <EditProfileForm
          institutions={institutions}
          departments={departments}
          interests={interests}
          defaults={{
            displayName: full.profile.display_name,
            bio: full.profile.bio ?? "",
            gender: full.profile.gender,
            genderPreference: full.profile.gender_preference,
            connectionType: full.profile.connection_type,
            departmentId: full.profile.department_id ?? "",
            level: full.profile.level ? String(full.profile.level) : "",
            institutionId: full.profile.institution_id,
            selectedInterestIds: selectedIds,
          }}
        />
      </section>

      {/* ── Preview ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="preview-heading">
        <h2 id="preview-heading" className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          How others see you
        </h2>
        <ProfilePreview
          data={full}
          photos={photos}
          primaryPhotoUrl={editPrimaryUrl}
        />
      </section>
    </Container>
  );
}
