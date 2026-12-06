import { GraduationCap, MapPin, Heart } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AuthCard, AuthCardHeader } from "@/components/auth/auth-card";
import { getPhotoSignedUrl, type FullProfile, type PhotoRow } from "@/actions/photos";

/** Async server component — renders a photo thumbnail with a signed URL. */
async function PhotoThumb({ photo }: { photo: PhotoRow }) {
  const url = await getPhotoSignedUrl(photo.storage_path);
  if (!url) return <div className="h-full w-full bg-[var(--bg-elevated)]" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="Profile photo" className="h-full w-full object-cover" />;
}

// ─── Local copy of label maps (avoids server/client import issues) ──────────

const CONNECTION_LABELS: Record<string, string> = {
  romantic:   "Romantic",
  friendship: "Friendship",
  study:      "Study Partner",
  open:       "Open to Anything",
};

const GENDER_PREF_LABELS: Record<string, string> = {
  male:     "Men",
  female:   "Women",
  everyone: "Everyone",
};

const GENDER_LABELS: Record<string, string> = {
  male:             "Male",
  female:           "Female",
  prefer_not_to_say: "Prefer not to say",
};

export function ProfilePreview({
  data,
  photos,
  primaryPhotoUrl,
}: {
  data: FullProfile;
  photos: PhotoRow[];
  primaryPhotoUrl?: string | null;
}) {
  const { profile, institution, department, interests } = data;

  return (
    <AuthCard>
      <AuthCardHeader
        title="Preview your profile"
        description="Step 6 of 6 — this is how you'll appear to others. Complete setup when you're happy."
      />

      <Card className="overflow-hidden">
        {/* Header */}
        <div className="flex items-start gap-4 p-5">
          <Avatar
            src={primaryPhotoUrl ?? null}
            name={profile.display_name}
            size="2xl"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">
              {profile.display_name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
              {institution && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {institution.short_name ?? institution.name}
                </span>
              )}
              {department && (
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3 w-3" aria-hidden="true" />
                  {department.name}
                  {profile.level ? `, ${profile.level}L` : ""}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" aria-hidden="true" />
                {CONNECTION_LABELS[profile.connection_type] ?? profile.connection_type}
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {profile.bio ? (
          <div className="border-t border-[var(--border)] px-5 py-4">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {profile.bio}
            </p>
          </div>
        ) : null}

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-4 border-t border-[var(--border)] px-5 py-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Gender</p>
            <p className="mt-0.5 text-[var(--text-secondary)]">
              {GENDER_LABELS[profile.gender] ?? profile.gender}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Wants to meet</p>
            <p className="mt-0.5 text-[var(--text-secondary)]">
              {GENDER_PREF_LABELS[profile.gender_preference] ?? profile.gender_preference}
            </p>
          </div>
        </div>

        {/* Interests */}
        {interests.length > 0 && (
          <div className="border-t border-[var(--border)] px-5 py-4">
            <p className="mb-2 text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Interests
            </p>
            <div className="flex flex-wrap gap-2">
              {interests.map((i) => (
                <Badge key={i.id} variant="default">{i.name}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Photos strip */}
        {photos.length > 0 && (
          <div className="border-t border-[var(--border)] px-5 py-4">
            <p className="mb-2 text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Photos
            </p>
            <div className="flex flex-wrap gap-2">
              {photos.slice(0, 6).map((p, i) => (
                <div
                  key={p.id}
                  className={`relative h-16 w-16 overflow-hidden rounded-[var(--radius-lg)] border ${
                    p.is_primary
                      ? "border-[var(--border-brand)]"
                      : "border-[var(--border)]"
                  }`}
                  title={p.is_primary ? "Primary photo" : `Photo ${i + 1}`}
                >
                  <PhotoThumb photo={p} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Photos count */}
        <div className="flex items-center justify-between border-t border-[var(--border)] px-5 py-3">
          <p className="text-xs text-[var(--text-muted)]">
            {photos.length > 0
              ? `${photos.length} photo${photos.length === 1 ? "" : "s"}`
              : "No photos yet"}
          </p>
          {photos.some((p) => p.is_primary) && (
            <Badge variant="primary" size="sm">Primary photo set</Badge>
          )}
        </div>

        {/* Missing bits notice */}
        {photos.length === 0 && (
          <div className="border-t border-[var(--border)] bg-[var(--color-warning-muted)]/30 px-5 py-3">
            <p className="text-xs text-[var(--color-warning)]">
              Tip: go back and add at least one photo — profiles with photos get
              significantly more attention.
            </p>
          </div>
        )}
      </Card>
    </AuthCard>
  );
}
