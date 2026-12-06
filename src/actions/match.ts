"use server";

import { createClient } from "@/lib/supabase/server";
import {
  calculateCompatibility,
  buildSnapshot,
  type CompatibilityResult,
  type RawInterest,
} from "@/lib/matching/compatibility";
import type { FormState } from "@/types/app";

const fail = (error: string): FormState => ({ success: false, error });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: any }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}

function ageFromDob(dob: string): number {
  return Math.floor(
    (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000),
  );
}

// ─── Shared match card type ───────────────────────────────────────────────────

export interface MatchCard {
  matchId: string;
  matchedAt: string;
  threadId: string | null;
  otherProfile: {
    id: string;
    displayName: string;
    age: number;
    bio: string | null;
    connectionType: string;
    departmentName: string | null;
    institutionName: string | null;
    level: number | null;
    primaryPhotoUrl: string | null;
    interests: string[];
  };
  compatibility: CompatibilityResult;
}

// ─── Get all active matches ───────────────────────────────────────────────────

export async function getMatches(): Promise<MatchCard[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Fetch active matches where the viewer is participant A or B
  const { data: matchRows } = await client
    .from("matches")
    .select("id, profile_a_id, profile_b_id, matched_at")
    .or(`profile_a_id.eq.${user.id},profile_b_id.eq.${user.id}`)
    .eq("is_active", true)
    .order("matched_at", { ascending: false });

  if (!matchRows || matchRows.length === 0) return [];

  // Determine the "other" profile ID for each match
  const otherIds = (matchRows as Array<{
    id: string;
    profile_a_id: string;
    profile_b_id: string;
    matched_at: string;
  }>).map((m) =>
    m.profile_a_id === user.id ? m.profile_b_id : m.profile_a_id,
  );

  // Fetch all other profiles in one query
  const { data: profiles } = await client
    .from("profiles")
    .select(`
      id, display_name, date_of_birth, bio, connection_type, level,
      departments ( name ),
      institutions ( name, short_name )
    `)
    .in("id", otherIds);

  if (!profiles) return [];

  // Primary photos for all other profiles
  const { data: photoRows } = await client
    .from("profile_photos")
    .select("profile_id, storage_path")
    .in("profile_id", otherIds)
    .eq("is_primary", true);

  const photoMap = new Map<string, string>(
    (photoRows ?? []).map((r: { profile_id: string; storage_path: string }) => [
      r.profile_id,
      r.storage_path,
    ]),
  );

  // Generate signed URLs in parallel
  const signedMap = new Map<string, string | null>();
  await Promise.all(
    Array.from(photoMap.entries()).map(async ([profileId, path]) => {
      const { data } = await supabase.storage
        .from("profile-photos")
        .createSignedUrl(path, 3600);
      signedMap.set(profileId, data?.signedUrl ?? null);
    }),
  );

  // Interests for all profiles (viewer + others) for compatibility
  const allIds = [user.id, ...otherIds];
  const { data: interestRows } = await client
    .from("user_interests")
    .select("profile_id, interest_id, interests(id, name, category)")
    .in("profile_id", allIds);

  type InterestRow = {
    profile_id: string;
    interest_id: string;
    interests: { id: string; name: string; category: string } | null;
  };

  const interestMap = new Map<string, { names: string[]; raw: RawInterest[] }>();
  for (const row of (interestRows ?? []) as InterestRow[]) {
    if (!row.interests) continue;
    const entry = interestMap.get(row.profile_id) ?? { names: [], raw: [] };
    entry.names.push(row.interests.name);
    entry.raw.push({ id: row.interest_id, category: row.interests.category });
    interestMap.set(row.profile_id, entry);
  }

  // Viewer settings for compatibility scoring
  const { data: viewerSettingsRow } = await client
    .from("user_settings")
    .select("email_notifications, push_notifications")
    .eq("profile_id", user.id)
    .maybeSingle();

  const { data: viewerProfileRow } = await client
    .from("profiles")
    .select("connection_type")
    .eq("id", user.id)
    .maybeSingle();

  const viewerConnectionType =
    (viewerProfileRow as { connection_type: string } | null)?.connection_type ?? "open";

  const viewerSnapshot = buildSnapshot(
    user.id,
    viewerConnectionType,
    interestMap.get(user.id)?.raw ?? [],
    (viewerSettingsRow as { email_notifications: boolean } | null)?.email_notifications,
    (viewerSettingsRow as { push_notifications: boolean } | null)?.push_notifications,
  );

  // Thread IDs
  const matchIds = (matchRows as Array<{ id: string }>).map((m) => m.id);
  const { data: threadRows } = await client
    .from("message_threads")
    .select("match_id, id")
    .in("match_id", matchIds);

  const threadMap = new Map<string, string>(
    (threadRows ?? []).map((t: { match_id: string; id: string }) => [t.match_id, t.id]),
  );

  // Other profiles settings for compatibility
  const { data: otherSettingsRows } = await client
    .from("user_settings")
    .select("profile_id, email_notifications, push_notifications")
    .in("profile_id", otherIds);

  type SettingsRow = {
    profile_id: string;
    email_notifications: boolean;
    push_notifications: boolean;
  };
  const settingsMap = new Map<string, SettingsRow>(
    (otherSettingsRows ?? []).map((s: SettingsRow) => [s.profile_id, s]),
  );

  // Build profile map
  type ProfileRow = {
    id: string;
    display_name: string;
    date_of_birth: string;
    bio: string | null;
    connection_type: string;
    level: number | null;
    departments: { name: string } | null;
    institutions: { name: string; short_name: string | null } | null;
  };
  const profileMap = new Map<string, ProfileRow>(
    (profiles as ProfileRow[]).map((p) => [p.id, p]),
  );

  // Assemble match cards
  return (matchRows as Array<{
    id: string;
    profile_a_id: string;
    profile_b_id: string;
    matched_at: string;
  }>).map((match) => {
    const otherId = match.profile_a_id === user.id ? match.profile_b_id : match.profile_a_id;
    const p = profileMap.get(otherId);
    if (!p) return null;

    const settings = settingsMap.get(otherId);
    const otherSnapshot = buildSnapshot(
      otherId,
      p.connection_type,
      interestMap.get(otherId)?.raw ?? [],
      settings?.email_notifications,
      settings?.push_notifications,
    );

    return {
      matchId:   match.id,
      matchedAt: match.matched_at,
      threadId:  threadMap.get(match.id) ?? null,
      otherProfile: {
        id:              otherId,
        displayName:     p.display_name,
        age:             ageFromDob(p.date_of_birth),
        bio:             p.bio,
        connectionType:  p.connection_type,
        departmentName:  p.departments?.name ?? null,
        institutionName: p.institutions
          ? (p.institutions.short_name ?? p.institutions.name)
          : null,
        level:           p.level,
        primaryPhotoUrl: signedMap.get(otherId) ?? null,
        interests:       interestMap.get(otherId)?.names ?? [],
      },
      compatibility: calculateCompatibility(viewerSnapshot, otherSnapshot),
    };
  }).filter((c): c is MatchCard => c !== null);
}

// ─── Unmatch ──────────────────────────────────────────────────────────────────

export async function unmatch(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const matchId = formData.get("matchId")?.toString();
  if (!matchId) return fail("Missing match ID.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  // Verify the user is a participant
  const { data: match } = await client
    .from("matches")
    .select("id, profile_a_id, profile_b_id, is_active")
    .eq("id", matchId)
    .maybeSingle();

  if (!match) return fail("Match not found.");

  const m = match as {
    id: string;
    profile_a_id: string;
    profile_b_id: string;
    is_active: boolean;
  };

  if (m.profile_a_id !== user.id && m.profile_b_id !== user.id) {
    return fail("You are not part of this match.");
  }

  if (!m.is_active) return fail("This match is already inactive.");

  const { error } = await client
    .from("matches")
    .update({ is_active: false, unmatched_by: user.id })
    .eq("id", matchId);

  if (error) return fail(error.message);
  return { success: true, error: "", message: "Unmatched." };
}

// ─── Get received likes ───────────────────────────────────────────────────────

export interface ReceivedLike {
  likeId: string;
  likedAt: string;
  fromProfile: {
    id: string;
    displayName: string;
    age: number;
    connectionType: string;
    departmentName: string | null;
    institutionName: string | null;
    primaryPhotoUrl: string | null;
    interests: string[];
  };
  compatibility: CompatibilityResult;
  alreadyMatched: boolean;
}

export async function getReceivedLikes(): Promise<ReceivedLike[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // People who liked me and I haven't liked back yet
  const { data: likeRows } = await client
    .from("likes")
    .select("id, liker_id, created_at")
    .eq("liked_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (!likeRows || likeRows.length === 0) return [];

  type LikeRow = { id: string; liker_id: string; created_at: string };
  const likerIds = (likeRows as LikeRow[]).map((l) => l.liker_id);

  // Check which ones I've already matched with
  const { data: matchRows } = await client
    .from("matches")
    .select("profile_a_id, profile_b_id")
    .or(`profile_a_id.eq.${user.id},profile_b_id.eq.${user.id}`)
    .eq("is_active", true);

  const matchedSet = new Set<string>(
    (matchRows ?? []).flatMap((m: { profile_a_id: string; profile_b_id: string }) => [
      m.profile_a_id,
      m.profile_b_id,
    ]),
  );

  // Fetch liker profiles
  const { data: profiles } = await client
    .from("profiles")
    .select(`
      id, display_name, date_of_birth, connection_type, level,
      departments ( name ),
      institutions ( name, short_name )
    `)
    .in("id", likerIds)
    .eq("is_active", true)
    .eq("is_suspended", false);

  if (!profiles) return [];

  type ProfileRow = {
    id: string;
    display_name: string;
    date_of_birth: string;
    connection_type: string;
    level: number | null;
    departments: { name: string } | null;
    institutions: { name: string; short_name: string | null } | null;
  };
  const profileMap = new Map<string, ProfileRow>(
    (profiles as ProfileRow[]).map((p) => [p.id, p]),
  );

  // Primary photos
  const { data: photoRows } = await client
    .from("profile_photos")
    .select("profile_id, storage_path")
    .in("profile_id", likerIds)
    .eq("is_primary", true);

  const photoMap = new Map<string, string>(
    (photoRows ?? []).map((r: { profile_id: string; storage_path: string }) => [
      r.profile_id,
      r.storage_path,
    ]),
  );

  const signedMap = new Map<string, string | null>();
  await Promise.all(
    Array.from(photoMap.entries()).map(async ([profileId, path]) => {
      const { data } = await supabase.storage
        .from("profile-photos")
        .createSignedUrl(path, 3600);
      signedMap.set(profileId, data?.signedUrl ?? null);
    }),
  );

  // Interests for compatibility
  const allIds = [user.id, ...likerIds];
  const { data: interestRows } = await client
    .from("user_interests")
    .select("profile_id, interest_id, interests(id, name, category)")
    .in("profile_id", allIds);

  type InterestRow = {
    profile_id: string;
    interest_id: string;
    interests: { id: string; name: string; category: string } | null;
  };
  const interestMap = new Map<string, { names: string[]; raw: RawInterest[] }>();
  for (const row of (interestRows ?? []) as InterestRow[]) {
    if (!row.interests) continue;
    const entry = interestMap.get(row.profile_id) ?? { names: [], raw: [] };
    entry.names.push(row.interests.name);
    entry.raw.push({ id: row.interest_id, category: row.interests.category });
    interestMap.set(row.profile_id, entry);
  }

  const { data: viewerProfileRow } = await client
    .from("profiles")
    .select("connection_type")
    .eq("id", user.id)
    .maybeSingle();

  const { data: viewerSettingsRow } = await client
    .from("user_settings")
    .select("email_notifications, push_notifications")
    .eq("profile_id", user.id)
    .maybeSingle();

  const viewerSnapshot = buildSnapshot(
    user.id,
    (viewerProfileRow as { connection_type: string } | null)?.connection_type ?? "open",
    interestMap.get(user.id)?.raw ?? [],
    (viewerSettingsRow as { email_notifications: boolean } | null)?.email_notifications,
    (viewerSettingsRow as { push_notifications: boolean } | null)?.push_notifications,
  );

  return (likeRows as LikeRow[])
    .map((like) => {
      const p = profileMap.get(like.liker_id);
      if (!p) return null;

      const otherSnapshot = buildSnapshot(
        like.liker_id,
        p.connection_type,
        interestMap.get(like.liker_id)?.raw ?? [],
      );

      return {
        likeId:   like.id,
        likedAt:  like.created_at,
        fromProfile: {
          id:              like.liker_id,
          displayName:     p.display_name,
          age:             ageFromDob(p.date_of_birth),
          connectionType:  p.connection_type,
          departmentName:  p.departments?.name ?? null,
          institutionName: p.institutions
            ? (p.institutions.short_name ?? p.institutions.name)
            : null,
          primaryPhotoUrl: signedMap.get(like.liker_id) ?? null,
          interests:       interestMap.get(like.liker_id)?.names ?? [],
        },
        compatibility: calculateCompatibility(viewerSnapshot, otherSnapshot),
        alreadyMatched: matchedSet.has(like.liker_id),
      };
    })
    .filter((l): l is ReceivedLike => l !== null);
}

// ─── Get today's remaining likes ──────────────────────────────────────────────

export async function getTodayLikesStats(): Promise<{
  used: number;
  limit: number;
  remaining: number;
}> {
  const { client } = await db();

  // We can't directly call the trigger; count today's likes instead
  const { data: { user: authUser } } = await (await createClient()).auth.getUser();
  if (!authUser) return { used: 0, limit: 20, remaining: 20 };

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const { count } = await client
    .from("likes")
    .select("id", { count: "exact", head: true })
    .eq("liker_id", authUser.id)
    .gte("created_at", startOfDay.toISOString());

  const { data: configRow } = await client
    .from("like_config")
    .select("value")
    .eq("key", "daily_free_limit")
    .maybeSingle();

  const limit = (configRow as { value: number } | null)?.value ?? 20;
  const used = count ?? 0;

  return { used, limit, remaining: Math.max(0, limit - used) };
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface NotificationItem {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const { client } = await db();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await client
    .from("notifications")
    .select("id, type, payload, is_read, created_at")
    .eq("profile_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  return (data ?? []).map((n: {
    id: string;
    type: string;
    payload: Record<string, unknown>;
    is_read: boolean;
    created_at: string;
  }) => ({
    id:        n.id,
    type:      n.type,
    payload:   n.payload ?? {},
    isRead:    n.is_read,
    createdAt: n.created_at,
  }));
}

export async function markAllNotificationsRead(): Promise<void> {
  const { client } = await db();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await client
    .from("notifications")
    .update({ is_read: true })
    .eq("profile_id", user.id)
    .eq("is_read", false);
}

export async function getUnreadNotificationCount(): Promise<number> {
  const { client } = await db();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count } = await client
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", user.id)
    .eq("is_read", false);

  return count ?? 0;
}
