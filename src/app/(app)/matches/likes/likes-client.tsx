"use client";

import React, { useOptimistic, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Heart, CheckCircle2 } from "lucide-react";
import { likeProfile } from "@/actions/discover";
import type { ReceivedLike } from "@/actions/match";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { CompatibilityBadge } from "@/components/shared/compatibility-badge";
import { formatRelativeTime } from "@/lib/utils/formatters";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function LikeItem({ like, onLikeBack }: {
  like: ReceivedLike;
  onLikeBack: (id: string) => void;
}) {
  const [likedBack, setLikedBack] = useState(like.alreadyMatched);
  const [loading, setLoading] = useState(false);

  const { fromProfile: p } = like;

  const handleLikeBack = async () => {
    if (likedBack || loading) return;
    setLoading(true);
    const fd = new FormData();
    fd.set("likedId", p.id);
    const result = await likeProfile(initialState, fd) as FormState & { matched?: boolean };
    setLoading(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    setLikedBack(true);
    onLikeBack(like.likeId);

    if (result.matched) {
      toast.success("🎉 It's a match!", {
        description: `You and ${p.displayName} matched.`,
        duration: 5000,
      });
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Link href={`/profile/${p.id}`} className="shrink-0">
          <Avatar
            src={p.primaryPhotoUrl}
            name={p.displayName}
            size="md"
          />
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <Link
                href={`/profile/${p.id}`}
                className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors"
              >
                {p.displayName}, {p.age}
              </Link>
              <p className="text-xs text-[var(--text-muted)]">
                {p.institutionName}
                {p.departmentName ? ` · ${p.departmentName}` : ""}
              </p>
              <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                Liked you {formatRelativeTime(like.likedAt)}
              </p>
            </div>
            <CompatibilityBadge result={like.compatibility} />
          </div>

          {p.interests.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {p.interests.slice(0, 3).map((name) => (
                <Badge key={name} variant="default" size="sm">{name}</Badge>
              ))}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            {likedBack ? (
              <div className="flex items-center gap-1.5 text-sm text-[var(--color-success)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {like.alreadyMatched ? "Matched!" : "Liked back"}
              </div>
            ) : (
              <Button
                size="sm"
                onClick={handleLikeBack}
                loading={loading}
              >
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                Like back
              </Button>
            )}
            <Link href={`/profile/${p.id}`}>
              <Button variant="ghost" size="sm">View profile</Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function LikesClient({ likes }: { likes: ReceivedLike[] }) {
  const [_likedBackIds, setLikedBackIds] = useOptimistic<Set<string>>(new Set());

  if (likes.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-7 w-7" />}
        title="No likes yet"
        description="When someone likes your profile, they'll appear here."
        action={
          <Link href="/discover">
            <Button size="sm" variant="secondary">Go discover people</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {likes.map((like) => (
        <LikeItem
          key={like.likeId}
          like={like}
          onLikeBack={(id) =>
            setLikedBackIds((prev) => new Set([...prev, id]))
          }
        />
      ))}
    </div>
  );
}
