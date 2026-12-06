"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { likeProfile } from "@/actions/discover";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

export function ProfileDetailClient({
  profileId,
  isLiked: initialLiked,
  hasMatch,
  threadId,
}: {
  profileId: string;
  isLiked: boolean;
  hasMatch: boolean;
  threadId: string | null;
}) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [loading, setLoading] = useState(false);
  const [matched, setMatched] = useState(hasMatch);

  const handleLike = async () => {
    if (liked || loading) return;
    setLoading(true);
    setLiked(true);

    const fd = new FormData();
    fd.set("likedId", profileId);
    const result = await likeProfile(initialState, fd) as FormState & { matched?: boolean };

    setLoading(false);

    if (!result.success) {
      setLiked(false);
      toast.error(result.error);
      return;
    }

    if (result.matched) {
      setMatched(true);
      toast.success("🎉 It's a match! You can now message each other.", {
        duration: 5000,
        action: { label: "Message", onClick: () => router.push("/matches") },
      });
    } else {
      toast("Liked! They'll see your interest.");
    }
  };

  return (
    <div className="flex gap-3">
      <Button
        variant={liked ? "primary" : "secondary"}
        className="flex-1"
        onClick={handleLike}
        disabled={liked || loading}
        loading={loading}
        aria-pressed={liked}
      >
        <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} aria-hidden="true" />
        {liked ? "Liked" : "Like"}
      </Button>

      {matched && threadId ? (
        <Link href={`/messages/${threadId}`} className="flex-1">
          <Button variant="secondary" className="w-full">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Message
          </Button>
        </Link>
      ) : matched ? (
        <Link href="/matches" className="flex-1">
          <Button variant="secondary" className="w-full">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            It&apos;s a match!
          </Button>
        </Link>
      ) : (
        <Button variant="ghost" className="flex-1" disabled aria-disabled="true">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Match to message
        </Button>
      )}
    </div>
  );
}
