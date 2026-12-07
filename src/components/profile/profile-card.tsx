import * as React from "react";
import Image from "next/image";
import { Heart, MessageCircle, Bookmark, MapPin, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ProfileCardData {
  id: string;
  displayName: string;
  age: number;
  department?: string | null;
  level?: number | null;
  bio?: string | null;
  connectionType: string;
  isVerified: boolean;
  primaryPhotoUrl?: string | null;
  interests?: string[];
  institution?: string;
}

export interface ProfileCardProps {
  profile: ProfileCardData;
  /** compact — grid tile. expanded — full detail. */
  variant?: "compact" | "expanded";
  onLike?: (id: string) => void;
  onMessage?: (id: string) => void;
  onSave?: (id: string) => void;
  isLiked?: boolean;
  isSaved?: boolean;
  className?: string;
}

const connectionLabels: Record<string, string> = {
  romantic:   "Romantic",
  friendship: "Friendship",
  study:      "Study Partner",
  open:       "Open",
};

// ─── Component ───────────────────────────────────────────────────────────────

export function ProfileCard({
  profile,
  variant = "compact",
  onLike,
  onMessage,
  onSave,
  isLiked = false,
  isSaved = false,
  className,
}: ProfileCardProps) {
  if (variant === "expanded") {
    return <ProfileCardExpanded {...{ profile, onLike, onMessage, onSave, isLiked, isSaved, className }} />;
  }
  return <ProfileCardCompact {...{ profile, onLike, onSave, isLiked, isSaved, className }} />;
}

// ─── Compact variant (grid tile) ─────────────────────────────────────────────

function ProfileCardCompact({
  profile,
  onLike,
  onSave,
  isLiked,
  isSaved,
  className,
}: Omit<ProfileCardProps, "variant" | "onMessage">) {
  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[var(--radius-2xl)]",
        "bg-[var(--bg-card)] border border-[var(--border)] wood-texture-card",
        "transition-all duration-[var(--duration-normal)] hover:border-[var(--border-strong)]",
        "hover:shadow-[var(--shadow-lg)] hover:-translate-y-1",
        "animate-card-enter",
        className,
      )}
    >
      {/* Photo */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-elevated)]">
        {profile.primaryPhotoUrl ? (
          <Image
            src={profile.primaryPhotoUrl}
            alt={profile.displayName}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Avatar name={profile.displayName} size="2xl" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Save button */}
        {onSave && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onSave(profile.id); }}
            aria-label={isSaved ? "Unsave profile" : "Save profile"}
            aria-pressed={isSaved}
            className={cn(
              "absolute right-3 top-3 flex h-8 w-8 items-center justify-center",
              "rounded-full border border-white/20 bg-black/40 backdrop-blur-sm",
              "text-white transition-colors hover:bg-black/60",
              "focus-visible:outline-2 focus-visible:outline-white",
            )}
          >
            <Bookmark
              className={cn("h-4 w-4", isSaved && "fill-current text-[var(--brand)]")}
              aria-hidden="true"
            />
          </button>
        )}

        {/* Verified badge */}
        {profile.isVerified && (
          <div className="absolute left-3 top-3">
            <Badge variant="verified" size="sm" dot>
              Verified
            </Badge>
          </div>
        )}

        {/* Info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-white leading-tight">
                {profile.displayName},{" "}
                <span className="font-normal">{profile.age}</span>
              </p>
              {profile.department && (
                <p className="mt-0.5 truncate text-xs text-white/70">
                  {profile.department}
                  {profile.level ? ` · ${profile.level}L` : ""}
                </p>
              )}
            </div>

            {/* Like button */}
            {onLike && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onLike(profile.id); }}
                aria-label={isLiked ? "Unlike" : "Like"}
                aria-pressed={isLiked}
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  "border border-white/20 backdrop-blur-sm transition-all",
                  "focus-visible:outline-2 focus-visible:outline-white",
                  isLiked
                    ? "bg-[var(--brand)] border-[var(--brand)] shadow-[var(--shadow-glow-coral)]"
                    : "bg-black/40 hover:bg-[var(--brand)] hover:border-[var(--brand)]",
                )}
              >
                <Heart
                  className={cn(
                    "h-4 w-4 transition-transform active:scale-125",
                    isLiked ? "fill-white text-white" : "text-white",
                  )}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer — interests / connection type */}
      {(profile.interests?.length ?? 0) > 0 || profile.connectionType ? (
        <div className="p-3 flex flex-wrap gap-1.5">
          <Badge variant="primary" size="sm">
            {connectionLabels[profile.connectionType] ?? profile.connectionType}
          </Badge>
          {profile.interests?.slice(0, 2).map((interest) => (
            <Badge key={interest} variant="default" size="sm">
              {interest}
            </Badge>
          ))}
        </div>
      ) : null}
    </article>
  );
}

// ─── Expanded variant (detail view header) ────────────────────────────────────

function ProfileCardExpanded({
  profile,
  onLike,
  onMessage,
  onSave,
  isLiked,
  isSaved,
  className,
}: Omit<ProfileCardProps, "variant">) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-[var(--radius-2xl)]",
        "bg-[var(--bg-card)] border border-[var(--border)]",
        className,
      )}
    >
      {/* Hero photo */}
      <div className="relative h-72 w-full overflow-hidden bg-[var(--bg-elevated)] sm:h-96">
        {profile.primaryPhotoUrl ? (
          <Image
            src={profile.primaryPhotoUrl}
            alt={profile.displayName}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 768px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Avatar name={profile.displayName} size="2xl" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

        {/* Save */}
        {onSave && (
          <button
            onClick={() => onSave(profile.id)}
            aria-label={isSaved ? "Unsave" : "Save"}
            aria-pressed={isSaved}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-sm text-white hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-white transition-colors"
          >
            <Bookmark className={cn("h-4 w-4", isSaved && "fill-current text-[var(--brand)]")} aria-hidden="true" />
          </button>
        )}

        {/* Identity */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-bold text-white leading-tight">
              {profile.displayName}, {profile.age}
            </h2>
            {profile.isVerified && (
              <Badge variant="verified" size="sm">Verified</Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-white/70">
            {profile.department && (
              <span className="flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {profile.department}{profile.level ? `, ${profile.level}L` : ""}
              </span>
            )}
            {profile.institution && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {profile.institution}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col gap-4">
        {/* Bio */}
        {profile.bio && (
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {profile.bio}
          </p>
        )}

        {/* Interests */}
        {(profile.interests?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-2">
            {profile.interests?.map((interest) => (
              <Badge key={interest} variant="default">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {/* CTA row */}
        <div className="flex gap-3 pt-1">
          {onLike && (
            <Button
              variant={isLiked ? "primary" : "secondary"}
              className="flex-1"
              onClick={() => onLike(profile.id)}
              aria-pressed={isLiked}
            >
              <Heart className={cn("h-4 w-4", isLiked && "fill-current")} aria-hidden="true" />
              {isLiked ? "Liked" : "Like"}
            </Button>
          )}
          {onMessage && (
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => onMessage(profile.id)}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
