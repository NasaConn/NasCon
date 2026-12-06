import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getMatches } from "@/actions/match";
import { MatchesClient } from "./matches-client";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Matches" };

export default async function MatchesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const matches = await getMatches();

  return (
    <Container size="content" className="py-6">
      <PageHeader
        title="Matches"
        description={
          matches.length > 0
            ? `${matches.length} mutual connection${matches.length === 1 ? "" : "s"}`
            : "Mutual connections appear here"
        }
        action={
          <Link
            href="/matches/likes"
            className="text-sm text-[var(--brand)] hover:underline"
          >
            Who liked me
          </Link>
        }
      />
      <MatchesClient matches={matches} />
    </Container>
  );
}
