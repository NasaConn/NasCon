import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfileById } from "@/actions/discover";
import { ProfileDetailClient } from "./profile-detail-client";
import { SafetyActions } from "./safety-actions";
import { Container } from "@/components/shared/container";
import { GraduationCap, MapPin, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const CONNECTION_LABELS: Record<string, string> = {
  romantic:   "Romantic",
  friendship: "Friendship",
  study:      "Study Partner",
  open:       "Open to Anything",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ userId: string }>;
}): Promise<Metadata> {
  const { userId } = await params;
  const profile = await getProfileById(userId);
  if (!profile) return { title: "Profile not found" };
  return { title: `${profile.displayName}, ${profile.age}` };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  // Own profile → redirect to edit
  if (userId === user.id) redirect("/profile/edit");

  const profile = await getProfileById(userId);
  if (!profile) notFound();

  const primaryPhoto = profile.photos.find((p) => p.isPrimary) ?? profile.photos[0];

  return (
    <Container size="narrow" className="py-6">
      {/* ── Back button ─────────────────────────────────────────────── */}
      <Link
        href="/discover"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        ← Back to Discover
      </Link>

      {/* ── Hero photo ─────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-card)]">
        {/* Hero */}
        <div className="relative h-72 w-full overflow-hidden bg-[var(--bg-elevated)] sm:h-96">
          {primaryPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={primaryPhoto.signedUrl}
              alt={profile.displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[var(--bg-elevated)]">
              <span className="text-7xl font-bold text-[var(--text-muted)] opacity-30">
                {profile.displayName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          {/* Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

          {/* Identity overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <h1 className="text-2xl font-bold text-white leading-tight">
              {profile.displayName}, {profile.age}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70">
              {profile.institutionName && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.institutionName}
                </span>
              )}
              {profile.departmentName && (
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.departmentName}{profile.level ? `, ${profile.level}L` : ""}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                {CONNECTION_LABELS[profile.connectionType] ?? profile.connectionType}
              </span>
            </div>
          </div>
        </div>

        {/* ── Bio ──────────────────────────────────────────────────── */}
        {profile.bio && (
          <div className="border-t border-[var(--border)] px-5 py-4">
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {profile.bio}
            </p>
          </div>
        )}

        {/* ── Interests ────────────────────────────────────────────── */}
        {profile.interests.length > 0 && (
          <div className="border-t border-[var(--border)] px-5 py-4">
            <p className="mb-2 text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Interests
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((name) => (
                <Badge key={name} variant="default">{name}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* ── Photo gallery ─────────────────────────────────────────── */}
        {profile.photos.length > 1 && (
          <div className="border-t border-[var(--border)] px-5 py-4">
            <p className="mb-3 text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Photos
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {profile.photos.map((photo) => (
                <div
                  key={photo.id}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-lg)] border ${
                    photo.isPrimary ? "border-[var(--border-brand)]" : "border-[var(--border)]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.signedUrl}
                    alt={`${profile.displayName} photo`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Actions (client — needs like state) ───────────────────── */}
        <div className="border-t border-[var(--border)] px-5 py-5">
          <ProfileDetailClient
            profileId={profile.id}
            isLiked={profile.isLiked}
            hasMatch={profile.hasMatch}
            threadId={profile.threadId}
          />
        </div>

        {/* ── Safety actions ─────────────────────────────────────────── */}
        <div className="border-t border-[var(--border)] px-5 py-4">
          <SafetyActions userId={profile.id} displayName={profile.displayName} />
        </div>
      </div>
    </Container>
  );
}
