"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { FormState } from "@/types/app";

const _fail = (error: string): FormState => ({ success: false, error });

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

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ThreadSummary {
  threadId: string;
  matchId:  string;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  unreadCount: number;
  otherProfile: {
    id: string;
    displayName: string;
    age: number;
    primaryPhotoUrl: string | null;
  };
  matchIsActive: boolean;
}

export interface MessageRow {
  id:       string;
  threadId: string;
  senderId: string;
  content:  string;
  isRead:   boolean;
  sentAt:   string;
  /** True when this message was sent by the current viewer */
  isOwn:    boolean;
  /** UI delivery state */
  status:   "sent" | "sending" | "failed";
}

export type SendMessageResult =
  | { success: true; error: ""; message: MessageRow }
  | { success: false; error: string; message?: undefined };

// ─── Validation ───────────────────────────────────────────────────────────────

const contentSchema = z
  .string()
  .min(1, "Message cannot be empty.")
  .max(2000, "Message must be 2000 characters or fewer.")
  .transform((s) => s.trim());

// ─── Get all conversation threads ────────────────────────────────────────────

export async function getThreads(): Promise<ThreadSummary[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Active matches the viewer is part of
  const { data: matchRows } = await client
    .from("matches")
    .select("id, profile_a_id, profile_b_id, is_active")
    .or(`profile_a_id.eq.${user.id},profile_b_id.eq.${user.id}`)
    .eq("is_active", true);

  if (!matchRows || matchRows.length === 0) return [];

  type MatchRow = {
    id: string;
    profile_a_id: string;
    profile_b_id: string;
    is_active: boolean;
  };

  const matchIds = (matchRows as MatchRow[]).map((m) => m.id);
  const matchMap = new Map<string, MatchRow>(
    (matchRows as MatchRow[]).map((m) => [m.id, m]),
  );

  // Threads for those matches
  const { data: threadRows } = await client
    .from("message_threads")
    .select("id, match_id, last_message_at")
    .in("match_id", matchIds)
    .order("last_message_at", { ascending: false, nullsFirst: false });

  if (!threadRows || threadRows.length === 0) return [];

  type ThreadRow = { id: string; match_id: string; last_message_at: string | null };
  const threadIds = (threadRows as ThreadRow[]).map((t) => t.id);

  // Other profile IDs
  const otherIds = (threadRows as ThreadRow[]).map((t) => {
    const m = matchMap.get(t.match_id);
    if (!m) return "";
    return m.profile_a_id === user.id ? m.profile_b_id : m.profile_a_id;
  }).filter(Boolean);

  // Fetch other profiles
  const { data: profiles } = await client
    .from("profiles")
    .select("id, display_name, date_of_birth")
    .in("id", otherIds);

  type ProfileRow = { id: string; display_name: string; date_of_birth: string };
  const profileMap = new Map<string, ProfileRow>(
    (profiles ?? []).map((p: ProfileRow) => [p.id, p]),
  );

  // Primary photos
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

  // Signed URLs
  const signedMap = new Map<string, string | null>();
  await Promise.all(
    Array.from(photoMap.entries()).map(async ([profileId, path]) => {
      const { data } = await supabase.storage
        .from("profile-photos")
        .createSignedUrl(path, 3600);
      signedMap.set(profileId, data?.signedUrl ?? null);
    }),
  );

  // Unread counts per thread
  const { data: unreadRows } = await client
    .from("messages")
    .select("thread_id, id", { count: "exact" })
    .in("thread_id", threadIds)
    .eq("is_read", false)
    .neq("sender_id", user.id);

  const unreadMap = new Map<string, number>();
  for (const row of (unreadRows ?? []) as Array<{ thread_id: string }>) {
    unreadMap.set(row.thread_id, (unreadMap.get(row.thread_id) ?? 0) + 1);
  }

  // Last message preview per thread
  const { data: lastMsgRows } = await client
    .from("messages")
    .select("thread_id, content, sent_at")
    .in("thread_id", threadIds)
    .order("sent_at", { ascending: false });

  const lastMsgMap = new Map<string, string>();
  for (const row of (lastMsgRows ?? []) as Array<{
    thread_id: string;
    content: string;
  }>) {
    if (!lastMsgMap.has(row.thread_id)) {
      lastMsgMap.set(row.thread_id, row.content);
    }
  }

  return (threadRows as ThreadRow[])
    .map((t) => {
      const match = matchMap.get(t.match_id);
      if (!match) return null;
      const otherId = match.profile_a_id === user.id
        ? match.profile_b_id
        : match.profile_a_id;
      const p = profileMap.get(otherId);
      if (!p) return null;

      return {
        threadId: t.id,
        matchId:  t.match_id,
        lastMessageAt: t.last_message_at,
        lastMessagePreview: lastMsgMap.get(t.id) ?? null,
        unreadCount: unreadMap.get(t.id) ?? 0,
        otherProfile: {
          id:              otherId,
          displayName:     p.display_name,
          age:             ageFromDob(p.date_of_birth),
          primaryPhotoUrl: signedMap.get(otherId) ?? null,
        },
        matchIsActive: match.is_active,
      };
    })
    .filter((t): t is ThreadSummary => t !== null);
}

// ─── Get messages in a thread ─────────────────────────────────────────────────

export async function getMessages(
  threadId: string,
  limit = 50,
  before?: string,
): Promise<{ messages: MessageRow[]; hasMore: boolean; otherProfileId: string | null }> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { messages: [], hasMore: false, otherProfileId: null };

  // Verify membership via RLS (the query will return nothing if not a participant)
  const { data: thread } = await client
    .from("message_threads")
    .select("id, match_id")
    .eq("id", threadId)
    .maybeSingle();

  if (!thread) return { messages: [], hasMore: false, otherProfileId: null };

  // Get the other participant
  const { data: match } = await client
    .from("matches")
    .select("id, profile_a_id, profile_b_id, is_active")
    .eq("id", (thread as { match_id: string }).match_id)
    .maybeSingle();

  const m = match as { id: string; profile_a_id: string; profile_b_id: string; is_active: boolean } | null;
  const otherProfileId = m
    ? m.profile_a_id === user.id ? m.profile_b_id : m.profile_a_id
    : null;

  let query = client
    .from("messages")
    .select("id, thread_id, sender_id, content, is_read, sent_at")
    .eq("thread_id", threadId)
    .order("sent_at", { ascending: false })
    .limit(limit + 1);

  if (before) {
    query = query.lt("sent_at", before);
  }

  const { data: rows } = await query;
  if (!rows) return { messages: [], hasMore: false, otherProfileId };

  type DbMsg = {
    id: string;
    thread_id: string;
    sender_id: string;
    content: string;
    is_read: boolean;
    sent_at: string;
  };

  const hasMore = rows.length > limit;
  const sliced = (rows as DbMsg[]).slice(0, limit).reverse();

  const messages: MessageRow[] = sliced.map((r) => ({
    id:       r.id,
    threadId: r.thread_id,
    senderId: r.sender_id,
    content:  r.content,
    isRead:   r.is_read,
    sentAt:   r.sent_at,
    isOwn:    r.sender_id === user.id,
    status:   "sent" as const,
  }));

  return { messages, hasMore, otherProfileId };
}

// ─── Send a message ───────────────────────────────────────────────────────────

const failSend = (error: string): SendMessageResult => ({ success: false, error });

export async function sendMessage(
  _prev: FormState,
  formData: FormData,
): Promise<SendMessageResult> {
  const threadId = formData.get("threadId")?.toString();
  const rawContent = formData.get("content")?.toString() ?? "";

  if (!threadId) return failSend("Missing thread ID.");

  const parsed = contentSchema.safeParse(rawContent);
  if (!parsed.success) {
    return failSend(parsed.error.issues[0]?.message ?? "Invalid message.");
  }
  const content = parsed.data;

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return failSend("Not authenticated.");

  const { data: inserted, error } = await client
    .from("messages")
    .insert({
      thread_id: threadId,
      sender_id: user.id,
      content,
    })
    .select("id, thread_id, sender_id, content, is_read, sent_at")
    .single();

  if (error) {
    if (error.message.includes("message_rate_limit_exceeded")) {
      return failSend("You are sending messages too quickly. Please wait a moment.");
    }
    if (error.message.includes("message_no_active_match")) {
      return failSend("You can only message people you have an active match with.");
    }
    if (error.message.includes("message_blocked")) {
      return failSend("You cannot message this person.");
    }
    if (error.message.includes("message_invalid_sender")) {
      return failSend("Invalid sender.");
    }
    return failSend(error.message);
  }

  const r = inserted as {
    id: string; thread_id: string; sender_id: string;
    content: string; is_read: boolean; sent_at: string;
  };

  // The DB trigger (SECURITY DEFINER) updates the thread's last_message_at.

  return {
    success: true,
    error: "",
    message: {
      id:       r.id,
      threadId: r.thread_id,
      senderId: r.sender_id,
      content:  r.content,
      isRead:   r.is_read,
      sentAt:   r.sent_at,
      isOwn:    true,
      status:   "sent",
    },
  };
}

// ─── Mark all messages in a thread as read ───────────────────────────────────

export async function markThreadRead(threadId: string): Promise<void> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await client
    .from("messages")
    .update({ is_read: true })
    .eq("thread_id", threadId)
    .neq("sender_id", user.id)
    .eq("is_read", false);
}

// ─── Get a single thread's membership info (for the conversation page) ────────

export async function getThreadInfo(threadId: string): Promise<{
  threadId: string;
  matchIsActive: boolean;
  otherProfile: {
    id: string;
    displayName: string;
    age: number;
    connectionType: string;
    primaryPhotoUrl: string | null;
  } | null;
} | null> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: thread } = await client
    .from("message_threads")
    .select("id, match_id")
    .eq("id", threadId)
    .maybeSingle();

  if (!thread) return null;

  const { data: match } = await client
    .from("matches")
    .select("id, profile_a_id, profile_b_id, is_active")
    .eq("id", (thread as { match_id: string }).match_id)
    .maybeSingle();

  if (!match) return null;

  const m = match as {
    id: string;
    profile_a_id: string;
    profile_b_id: string;
    is_active: boolean;
  };

  const otherId = m.profile_a_id === user.id ? m.profile_b_id : m.profile_a_id;

  const { data: profile } = await client
    .from("profiles")
    .select("id, display_name, date_of_birth, connection_type")
    .eq("id", otherId)
    .maybeSingle();

  const p = profile as {
    id: string;
    display_name: string;
    date_of_birth: string;
    connection_type: string;
  } | null;

  let primaryPhotoUrl: string | null = null;
  if (p) {
    const { data: photo } = await client
      .from("profile_photos")
      .select("storage_path")
      .eq("profile_id", otherId)
      .eq("is_primary", true)
      .maybeSingle();

    if (photo) {
      const { data: signed } = await supabase.storage
        .from("profile-photos")
        .createSignedUrl((photo as { storage_path: string }).storage_path, 3600);
      primaryPhotoUrl = signed?.signedUrl ?? null;
    }
  }

  return {
    threadId: threadId,
    matchIsActive: m.is_active,
    otherProfile: p
      ? {
          id:              p.id,
          displayName:     p.display_name,
          age:             ageFromDob(p.date_of_birth),
          connectionType:  p.connection_type,
          primaryPhotoUrl,
        }
      : null,
  };
}
