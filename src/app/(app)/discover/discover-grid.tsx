"use client";

import React from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { ProfileCard } from "@/components/profile/profile-card";
import { SkeletonProfileCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import type { DiscoverProfile } from "@/actions/discover";

interface Props {
  profiles: DiscoverProfile[];
  likedIds: Set<string>;
  onLike: (id: string) => void;
  loading?: boolean;
}

export function DiscoverGrid({ profiles, likedIds, onLike, loading }: Props) {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
        aria-busy="true"
        aria-label="Loading profiles"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonProfileCard key={i} />
        ))}
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-7 w-7" />}
        title="No profiles found"
        description="Try adjusting your filters or check back later when more people join."
        action={
          <Link href="/profile/edit">
            <Button variant="secondary" size="sm">
              Update my preferences
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      role="feed"
      aria-label="Discover profiles"
    >
      {profiles.map((profile, index) => (
        <Link
          key={profile.id}
          href={`/profile/${profile.id}`}
          className="focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] focus-visible:rounded-[var(--radius-2xl)]"
          aria-label={`View ${profile.displayName}'s profile`}
          style={{ "--card-index": index } as React.CSSProperties}
        >
          <ProfileCard
            profile={{
              id:              profile.id,
              displayName:     profile.displayName,
              age:             profile.age,
              department:      profile.departmentName,
              level:           profile.level,
              bio:             profile.bio,
              connectionType:  profile.connectionType,
              isVerified:      false,
              primaryPhotoUrl: profile.primaryPhotoUrl,
              interests:       profile.interests,
              institution:     profile.institutionName ?? undefined,
            }}
            variant="compact"
            isLiked={likedIds.has(profile.id)}
            onLike={(id) => {
              onLike(id);
            }}
          />
        </Link>
      ))}
    </div>
  );
}
