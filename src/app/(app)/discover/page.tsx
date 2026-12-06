import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDiscoverProfiles } from "@/actions/discover";
import { getInstitutions, getDepartments, getInterests } from "@/actions/profile";
import { DiscoverShell } from "./discover-shell";

export const metadata: Metadata = { title: "Discover" };

export default async function DiscoverPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  // Load filter options + first page in parallel
  const [institutions, interests, initialPage] = await Promise.all([
    getInstitutions(),
    getInterests(),
    getDiscoverProfiles(0, {}),
  ]);

  // Get the viewer's institution for department list
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: viewer } = await (supabase as any)
    .from("profiles")
    .select("institution_id, gender_preference")
    .eq("id", user.id)
    .maybeSingle();

  const viewerData = viewer as {
    institution_id: string;
    gender_preference: string;
  } | null;

  const departments = viewerData?.institution_id
    ? await getDepartments(viewerData.institution_id)
    : [];

  return (
    <DiscoverShell
      initialPage={initialPage}
      institutions={institutions}
      departments={departments}
      interests={interests}
      viewerInstitutionId={viewerData?.institution_id ?? ""}
      viewerGenderPreference={viewerData?.gender_preference ?? "everyone"}
    />
  );
}
