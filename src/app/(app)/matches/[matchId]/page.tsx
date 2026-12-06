import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getMatches } from "@/actions/match";
import { Container } from "@/components/shared/container";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompatibilityBadge } from "@/components/shared/compatibility-badge";
import { Heart, MessageCircle, Sparkles } from "lucide-react";

export const metadata: Metadata = { title: "It's a match!" };

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const matches = await getMatches();
  const match = matches.find((m) => m.matchId === matchId);
  if (!match) notFound();

  const { otherProfile: p, compatibility } = match;

  return (
    <Container size="narrow" className="py-10">
      {/* Success banner */}
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[var(--brand)] overflow-hidden">
            <Avatar src={p.primaryPhotoUrl} name={p.displayName} size="2xl" />
          </div>
          <div className="flex flex-col items-center gap-1">
            <Heart className="h-10 w-10 text-[var(--brand)] fill-[var(--brand)]" aria-hidden="true" />
            <Sparkles className="h-5 w-5 text-[var(--color-warning)]" aria-hidden="true" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
          It&apos;s a match!
        </h1>
        <p className="mt-2 text-[var(--text-muted)]">
          You and{" "}
          <strong className="text-[var(--text-primary)]">{p.displayName}</strong>{" "}
          liked each other.
        </p>

        <div className="mt-3 flex justify-center">
          <CompatibilityBadge result={compatibility} />
        </div>
      </div>

      {/* Profile card */}
      <div className="rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden mb-6">
        {p.primaryPhotoUrl && (
          <div className="h-48 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.primaryPhotoUrl}
              alt={p.displayName}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-5">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            {p.displayName}, {p.age}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            {p.institutionName}
            {p.departmentName ? ` · ${p.departmentName}` : ""}
            {p.level ? `, ${p.level}L` : ""}
          </p>
          {p.bio && (
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
              {p.bio}
            </p>
          )}
          {p.interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {p.interests.map((name) => (
                <Badge key={name} variant="default" size="sm">{name}</Badge>
              ))}
            </div>
          )}
        </div>

        {/* Compatibility explanation */}
        {compatibility.reasons.length > 0 && (
          <div className="border-t border-[var(--border)] px-5 py-4 bg-[var(--bg-elevated)]">
            <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-2">
              Why you match
            </p>
            <ul className="flex flex-col gap-1.5">
              {compatibility.reasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--brand)]" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-[var(--text-muted)] opacity-60">
              Compatibility signals are based on shared interests and intentions only.
            </p>
          </div>
        )}
      </div>

      {/* CTAs */}
      <div className="flex flex-col gap-3">
        {match.threadId ? (
          <Link href={`/messages/${match.threadId}`}>
            <Button className="w-full" size="lg">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Send a message
            </Button>
          </Link>
        ) : null}
        <Link href="/matches">
          <Button variant="secondary" className="w-full">
            View all matches
          </Button>
        </Link>
        <Link href="/discover">
          <Button variant="ghost" className="w-full">
            Keep discovering
          </Button>
        </Link>
      </div>
    </Container>
  );
}
