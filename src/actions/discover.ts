"use server";

import { createClient } from "@/lib/supabase/server";
import { DEFAULT_PAGE_SIZE } from "@/lib/config";
import type { FormState } from "@/types/app";

const fail = (error: string): FormState => ({ success: false, error });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: any }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}

// ─── Shared age helper ────────────────────────────────────────────────────────

function ageFromDob(dob: string): number {
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000),
  );
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DiscoverFilters {
  /** "own" = same institution only, "nasarawa" = all institutions */
  scope?: "own" | "nasarawa";
  connectionType?: string;
  /** Gender of profiles to show (derived from viewer's preference by default) */
  gender?: string;
  departmentId?: string;
  level?: number;
  interestId?: string;
  minAge?: number;
  maxAge?: number;
  institutionId?: string;
}

export interface DiscoverProfile {
  id: string;
  displayName: string;
  age: number;
  gender: string;
  connectionType: string;
  bio: string | null;
  level: number | null;
  departmentName: string | null;
  institutionName: string | null;
  institutionId: string;
  primaryPhotoUrl: string | null;
  interests: string[];
  isLiked: boolean;
}

export interface DiscoverPage {
  profiles: DiscoverProfile[];
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ─── Main discovery query ─────────────────────────────────────────────────────

export async function getDiscoverProfiles(
  page = 0,
  filters: DiscoverFilters = {},
): Promise<DiscoverPage> {
  const { supabase, client } = await db();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { profiles: [], page, pageSize: DEFAULT_PAGE_SIZE, hasMore: false };

  // Get the viewer's own profile + settings for eligibility checks
  const { data: viewerRaw } = await client
    .from("profiles")
    .select("id, institution_id, gender, gender_preference, date_of_birth")
    .eq("id", user.id)
    .maybeSingle();

  if (!viewerRaw) return { profiles: [], page, pageSize: DEFAULT_PAGE_SIZE, hasMore: false };

  const viewer = viewerRaw as {
    id: string;
    institution_id: string;
    gender: string;
    gender_preference: string;
    date_of_birth: string;
  };

  // IDs the viewer has already liked (never show again in the feed)
  const { data: likedRows } = await client
    .from("likes")
    .select("liked_id")
    .eq("liker_id", user.id);
  const likedIds = new Set<string>(
    (likedRows ?? []).map((r: { liked_id: string }) => r.liked_id),
  );

  // Block relationships in both directions
  const { data: blockedRows } = await client
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", user.id);
  const { data: blockedByRows } = await client
    .from("blocks")
    .select("blocker_id")
    .eq("blocked_id", user.id);

  const blockedIds = new Set<string>([
    ...(blockedRows ?? []).map((r: { blocked_id: string }) => r.blocked_id),
    ...(blockedByRows ?? []).map((r: { blocker_id: string }) => r.blocker_id),
  ]);

  // Determine institution scope
  const scopeInstitutionId =
    filters.scope === "nasarawa" ? undefined : (filters.institutionId ?? viewer.institution_id);

  // Determine gender filter from viewer preference unless overridden
  const genderFilter =
    filters.gender ??
    (viewer.gender_preference === "everyone" ? undefined : viewer.gender_preference);

  // Pagination
  const from = page * DEFAULT_PAGE_SIZE;
  const to = from + DEFAULT_PAGE_SIZE - 1;

  // Query profiles
  let query = client
    .from("profiles")
    .select(`
      id,
      display_name,
      date_of_birth,
      gender,
      gender_preference,
      connection_type,
      bio,
      level,
      department_id,
      institution_id,
      last_active_at,
      onboarding_completed,
      departments ( name ),
      institutions ( name, short_name )
    `)
    .eq("is_active", true)
    .eq("is_suspended", false)
    .eq("onboarding_completed", true)
    .neq("id", user.id);

  // Institution scope
  if (scopeInstitutionId) {
    query = query.eq("institution_id", scopeInstitutionId);
  }

  // Gender filter
  if (genderFilter && genderFilter !== "everyone") {
    query = query.eq("gender", genderFilter);
  }

  // Connection type filter
  if (filters.connectionType && filters.connectionType !== "all") {
    query = query.eq("connection_type", filters.connectionType);
  }

  // Department filter
  if (filters.departmentId) {
    query = query.eq("department_id", filters.departmentId);
  }

  // Level filter
  if (filters.level) {
    query = query.eq("level", filters.level);
  }

  // Order by most recently active
  query = query.order("last_active_at", { ascending: false, nullsFirst: false });
  query = query.range(from, to + 20); // fetch extra to account for client-side filtering

  const { data: rawProfiles } = await query;
  if (!rawProfiles) return { profiles: [], page, pageSize: DEFAULT_PAGE_SIZE, hasMore: false };

  // Filter out liked/blocked users client-side (simpler than complex SQL)
  const eligible = (rawProfiles as Record<string, unknown>[]).filter((p) => {
    const id = p["id"] as string;
    if (likedIds.has(id)) return false;
    if (blockedIds.has(id)) return false;
    return true;
  });

  // Check show_in_discover setting — batch fetch
  const eligibleIds = eligible.map((p) => p["id"] as string);
  if (eligibleIds.length === 0) {
    return { profiles: [], page, pageSize: DEFAULT_PAGE_SIZE, hasMore: false };
  }

  const { data: settingsRows } = await client
    .from("user_settings")
    .select("profile_id, show_in_discover, profile_visibility")
    .in("profile_id", eligibleIds);

  const settingsMap = new Map<string, { show_in_discover: boolean; profile_visibility: string }>(
    (settingsRows ?? []).map((s: {
      profile_id: string;
      show_in_discover: boolean;
      profile_visibility: string;
    }) => [s.profile_id, s]),
  );

  // Filter by discovery settings; default to visible if no settings row yet
  const visible = eligible.filter((p) => {
    const settings = settingsMap.get(p["id"] as string);
    if (!settings) return true; // no settings row = default visible
    if (!settings.show_in_discover) return false;
    if (settings.profile_visibility === "hidden") return false;
    return true;
  });

  // Age filter (computed from date_of_birth)
  const ageFiltered = visible.filter((p) => {
    const dob = p["date_of_birth"] as string;
    if (!dob) return false;
    const age = ageFromDob(dob);
    if (age < 18) return false; // hard floor — never show minors
    if (filters.minAge && age < filters.minAge) return false;
    if (filters.maxAge && age > filters.maxAge) return false;
    return true;
  });

  // Interest filter
  let interestFiltered = ageFiltered;
  if (filters.interestId) {
    const { data: interestRows } = await client
      .from("user_interests")
      .select("profile_id")
      .eq("interest_id", filters.interestId)
      .in("profile_id", ageFiltered.map((p) => p["id"] as string));

    const withInterest = new Set(
      (interestRows ?? []).map((r: { profile_id: string }) => r.profile_id),
    );
    interestFiltered = ageFiltered.filter((p) => withInterest.has(p["id"] as string));
  }

  // Paginate the filtered result
  const pageSlice = interestFiltered.slice(0, DEFAULT_PAGE_SIZE);
  const hasMore = interestFiltered.length > DEFAULT_PAGE_SIZE;

  if (pageSlice.length === 0) {
    return { profiles: [], page, pageSize: DEFAULT_PAGE_SIZE, hasMore: false };
  }

  // Fetch primary photos for visible profiles
  const profileIds = pageSlice.map((p) => p["id"] as string);
  const { data: photoRows } = await client
    .from("profile_photos")
    .select("profile_id, storage_path")
    .in("profile_id", profileIds)
    .eq("is_primary", true);

  const photoMap = new Map<string, string>(
    (photoRows ?? []).map((r: { profile_id: string; storage_path: string }) => [
      r.profile_id,
      r.storage_path,
    ]),
  );

  // Fetch interests for visible profiles
  const { data: interestRows } = await client
    .from("user_interests")
    .select("profile_id, interests(name)")
    .in("profile_id", profileIds);

  const interestMap = new Map<string, string[]>();
  for (const row of (interestRows ?? []) as Array<{
    profile_id: string;
    interests: { name: string } | null;
  }>) {
    if (!row.interests) continue;
    const arr = interestMap.get(row.profile_id) ?? [];
    arr.push(row.interests.name);
    interestMap.set(row.profile_id, arr);
  }

  // Generate signed URLs in parallel
  const signedUrls = await Promise.all(
    pageSlice.map(async (p) => {
      const path = photoMap.get(p["id"] as string);
      if (!path) return null;
      const { data } = await supabase.storage
        .from("profile-photos")
        .createSignedUrl(path, 3600);
      return data?.signedUrl ?? null;
    }),
  );

  // Map to DiscoverProfile
  const profiles: DiscoverProfile[] = pageSlice.map((p, i) => {
    const depts = p["departments"] as { name: string } | null;
    const insts = p["institutions"] as { name: string; short_name: string | null } | null;
    return {
      id:              p["id"] as string,
      displayName:     p["display_name"] as string,
      age:             ageFromDob(p["date_of_birth"] as string),
      gender:          p["gender"] as string,
      connectionType:  p["connection_type"] as string,
      bio:             (p["bio"] as string | null) ?? null,
      level:           (p["level"] as number | null) ?? null,
      departmentName:  depts?.name ?? null,
      institutionName: insts ? (insts.short_name ?? insts.name) : null,
      institutionId:   p["institution_id"] as string,
      primaryPhotoUrl: signedUrls[i] ?? null,
      interests:       interestMap.get(p["id"] as string) ?? [],
      isLiked:         false,
    };
  });

  return { profiles, page, pageSize: DEFAULT_PAGE_SIZE, hasMore };
}

// ─── Like a profile ───────────────────────────────────────────────────────────

export async function likeProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState & { matched?: boolean }> {
  const likedId = formData.get("likedId")?.toString();
  if (!likedId) return fail("Missing profile ID.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  if (user.id === likedId) return fail("You cannot like your own profile.");

  // Upsert — if already liked, ignore; DB trigger enforces daily limit
  const { error } = await client.from("likes").upsert(
    { liker_id: user.id, liked_id: likedId },
    { onConflict: "liker_id,liked_id", ignoreDuplicates: true },
  );

  if (error) {
    // Surface the daily limit message cleanly
    if (error.message.includes("daily_like_limit_exceeded")) {
      return fail("You have reached your daily like limit. Try again tomorrow.");
    }
    return fail(error.message);
  }

  // Check for mutual like → match created by DB trigger, just detect it here
  const { data: match } = await client
    .from("matches")
    .select("id")
    .or(
      `and(profile_a_id.eq.${user.id},profile_b_id.eq.${likedId}),` +
      `and(profile_a_id.eq.${likedId},profile_b_id.eq.${user.id})`,
    )
    .eq("is_active", true)
    .maybeSingle();

  return {
    success: true,
    error: "",
    matched: Boolean(match),
    message: match ? "It's a match!" : "Liked!",
  };
}

// ─── Get IDs the current user has liked ──────────────────────────────────────

export async function getMyLikedIds(): Promise<string[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await client
    .from("likes")
    .select("liked_id")
    .eq("liker_id", user.id);

  return (data ?? []).map((r: { liked_id: string }) => r.liked_id);
}

// ─── Get a single public profile by ID ───────────────────────────────────────

export interface PublicProfile {
  id: string;
  displayName: string;
  age: number;
  gender: string;
  connectionType: string;
  bio: string | null;
  level: number | null;
  departmentName: string | null;
  institutionName: string | null;
  interests: string[];
  photos: { id: string; signedUrl: string; isPrimary: boolean }[];
  isLiked: boolean;
  hasMatch: boolean;
  matchId: string | null;
  threadId: string | null;
}

export async function getProfileById(
  targetId: string,
): Promise<PublicProfile | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Fetch the target profile — RLS enforces it must be discoverable
  const { data: profileRaw } = await client
    .from("profiles")
    .select(`
      id, display_name, date_of_birth, gender, connection_type,
      bio, level,
      departments ( name ),
      institutions ( name, short_name )
    `)
    .eq("id", targetId)
    .eq("is_active", true)
    .eq("is_suspended", false)
    .maybeSingle();

  if (!profileRaw) return null;

  const p = profileRaw as Record<string, unknown>;

  // Fetch photos (all, in order)
  const { data: photoRows } = await client
    .from("profile_photos")
    .select("id, storage_path, is_primary, display_order")
    .eq("profile_id", targetId)
    .order("display_order");

  // Generate signed URLs in parallel
  const photos = await Promise.all(
    (photoRows ?? []).map(async (row: {
      id: string;
      storage_path: string;
      is_primary: boolean;
      display_order: number;
    }) => {
      const { data } = await supabase.storage
        .from("profile-photos")
        .createSignedUrl(row.storage_path, 3600);
      return {
        id:        row.id,
        signedUrl: data?.signedUrl ?? "",
        isPrimary: row.is_primary,
      };
    }),
  );

  // Fetch interests
  const { data: interestRows } = await client
    .from("user_interests")
    .select("interests(name)")
    .eq("profile_id", targetId);

  const interests = (interestRows ?? [])
    .map((r: { interests: { name: string } | null }) => r.interests?.name)
    .filter(Boolean) as string[];

  // Check if viewer has liked this profile
  const { data: likeRow } = await client
    .from("likes")
    .select("id")
    .eq("liker_id", user.id)
    .eq("liked_id", targetId)
    .maybeSingle();

  // Check for active match
  const { data: matchRow } = await client
    .from("matches")
    .select("id")
    .or(
      `and(profile_a_id.eq.${user.id},profile_b_id.eq.${targetId}),` +
      `and(profile_a_id.eq.${targetId},profile_b_id.eq.${user.id})`,
    )
    .eq("is_active", true)
    .maybeSingle();

  // Thread for matched users
  let threadId: string | null = null;
  if (matchRow) {
    const { data: thread } = await client
      .from("message_threads")
      .select("id")
      .eq("match_id", (matchRow as { id: string }).id)
      .maybeSingle();
    threadId = (thread as { id: string } | null)?.id ?? null;
  }

  const depts = p["departments"] as { name: string } | null;
  const insts = p["institutions"] as { name: string; short_name: string | null } | null;

  return {
    id:              p["id"] as string,
    displayName:     p["display_name"] as string,
    age:             ageFromDob(p["date_of_birth"] as string),
    gender:          p["gender"] as string,
    connectionType:  p["connection_type"] as string,
    bio:             (p["bio"] as string | null) ?? null,
    level:           (p["level"] as number | null) ?? null,
    departmentName:  depts?.name ?? null,
    institutionName: insts ? (insts.short_name ?? insts.name) : null,
    interests,
    photos,
    isLiked:  Boolean(likeRow),
    hasMatch: Boolean(matchRow),
    matchId:  matchRow ? (matchRow as { id: string }).id : null,
    threadId,
  };
}
