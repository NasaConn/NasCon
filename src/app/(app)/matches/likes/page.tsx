import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getReceivedLikes, getTodayLikesStats } from "@/actions/match";
import { LikesClient } from "./likes-client";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Who liked you" };

export default async function LikesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const [likes, stats] = await Promise.all([
    getReceivedLikes(),
    getTodayLikesStats(),
  ]);

  return (
    <Container size="content" className="py-6">
      <PageHeader
        title="Who liked you"
        description={
          likes.length > 0
            ? `${likes.length} ${likes.length === 1 ? "person" : "people"} liked your profile`
            : "People who like you appear here"
        }
        action={
          <Link
            href="/matches"
            className="text-sm text-[var(--brand)] hover:underline"
          >
            ← Matches
          </Link>
        }
      />

      {/* Daily limit indicator */}
      <div className="mb-5 flex items-center gap-3 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3">
        <div className="flex-1">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Today&apos;s likes: {stats.used} / {stats.limit}
          </p>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-[var(--brand)] transition-all"
              style={{ width: `${Math.min((stats.used / stats.limit) * 100, 100)}%` }}
              role="progressbar"
              aria-valuenow={stats.used}
              aria-valuemin={0}
              aria-valuemax={stats.limit}
            />
          </div>
        </div>
        <span className="text-xs text-[var(--text-muted)] shrink-0">
          {stats.remaining} left
        </span>
      </div>

      <LikesClient likes={likes} />
    </Container>
  );
}
