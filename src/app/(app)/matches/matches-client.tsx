"use client";

import React, { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { Heart, MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import { unmatch } from "@/actions/match";
import type { MatchCard } from "@/actions/match";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { CompatibilityBadge } from "@/components/shared/compatibility-badge";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { formatRelativeTime } from "@/lib/utils/formatters";
import type { FormState } from "@/types/app";

const initialState: FormState = { success: false, error: "" };

function UnmatchButton({ matchId, onSuccess }: { matchId: string; onSuccess: () => void }) {
  const [, action] = useActionState(async (_prev: FormState, fd: FormData) => {
    const result = await unmatch(_prev, fd);
    if (result.success) {
      toast("Unmatched.");
      onSuccess();
    } else {
      toast.error(result.error);
    }
    return result;
  }, initialState);

  const { pending } = useFormStatus();

  return (
    <form action={action}>
      <input type="hidden" name="matchId" value={matchId} />
      <Button type="submit" variant="destructive" size="sm" loading={pending}>
        Unmatch
      </Button>
    </form>
  );
}

function MatchItem({ match, onRemove }: { match: MatchCard; onRemove: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [unmatchOpen, setUnmatchOpen] = useState(false);

  const { otherProfile: p, compatibility } = match;

  return (
    <Card className="overflow-hidden">
      <div className="flex items-start gap-4 p-4">
        {/* Photo */}
        <Link href={`/profile/${p.id}`} className="shrink-0">
          <Avatar
            src={p.primaryPhotoUrl}
            name={p.displayName}
            size="lg"
            ring={compatibility.tier === "high" ? "coral" : "none"}
          />
        </Link>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <Link
                href={`/profile/${p.id}`}
                className="font-semibold text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors"
              >
                {p.displayName}, {p.age}
              </Link>
              <p className="text-xs text-[var(--text-muted)]">
                {p.institutionName}
                {p.departmentName ? ` · ${p.departmentName}` : ""}
                {p.level ? `, ${p.level}L` : ""}
              </p>
              <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                Matched {formatRelativeTime(match.matchedAt)}
              </p>
            </div>
            <CompatibilityBadge result={compatibility} />
          </div>

          {/* Interests */}
          {p.interests.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {p.interests.slice(0, 3).map((name) => (
                <Badge key={name} variant="default" size="sm">{name}</Badge>
              ))}
              {p.interests.length > 3 && (
                <Badge variant="default" size="sm">+{p.interests.length - 3}</Badge>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Compatibility explanation (expandable) */}
      {compatibility.reasons.length > 0 && (
        <div className="border-t border-[var(--border)] px-4 py-2">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors w-full"
          >
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            Why you match — {compatibility.label} compatibility
          </button>
          {expanded && (
            <ul className="mt-2 flex flex-col gap-1 pb-1">
              {compatibility.reasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[10px] text-[var(--text-muted)] opacity-60 mt-1">
            Compatibility signals are based on shared interests and intentions only — not a prediction.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="border-t border-[var(--border)] px-4 py-3 flex items-center gap-2">
        {match.threadId ? (
          <Link href={`/messages/${match.threadId}`} className="flex-1">
            <Button variant="primary" size="sm" className="w-full">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Message
            </Button>
          </Link>
        ) : (
          <Link href={`/profile/${p.id}`} className="flex-1">
            <Button variant="secondary" size="sm" className="w-full">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              View profile
            </Button>
          </Link>
        )}

        {/* Unmatch dialog */}
        <Dialog open={unmatchOpen} onOpenChange={setUnmatchOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-[var(--text-muted)]">
              ···
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Unmatch {p.displayName}?</DialogTitle>
              <DialogDescription>
                You will no longer be able to message each other and this match will
                be removed from your list.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setUnmatchOpen(false)}>Cancel</Button>
              <UnmatchButton
                matchId={match.matchId}
                onSuccess={() => { setUnmatchOpen(false); onRemove(match.matchId); }}
              />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
}

export function MatchesClient({ matches: initial }: { matches: MatchCard[] }) {
  const [matches, setMatches] = useState(initial);

  if (matches.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-7 w-7" />}
        title="No matches yet"
        description="Like someone who likes you back and you'll both show up here."
        action={
          <Link href="/discover">
            <Button size="sm">Discover people</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {matches.map((match) => (
        <MatchItem
          key={match.matchId}
          match={match}
          onRemove={(id) => setMatches((prev) => prev.filter((m) => m.matchId !== id))}
        />
      ))}
    </div>
  );
}
