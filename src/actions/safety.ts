"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { FormState } from "@/types/app";

const fail = (error: string): FormState => ({ success: false, error });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: any }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}

// ─── Validation ───────────────────────────────────────────────────────────────

const reportSchema = z.object({
  reportedId: z.string().min(1, "Missing target user."),
  reason: z.enum([
    "fake_profile", "impersonation", "harassment", "inappropriate",
    "spam", "scam", "threats", "underage", "other",
  ] as const, { error: "Please choose a reason" }),
  description: z.string().max(1000, "Description must be 1000 characters or fewer.").optional(),
  targetType: z.enum(["profile", "photo", "message"]).default("profile"),
  targetRef: z.string().optional(),
  contentSnapshot: z.string().max(2000).optional(),
});

// ─── Submit a report ─────────────────────────────────────────────────────────

export async function submitReport(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = reportSchema.safeParse({
    reportedId:  formData.get("reportedId"),
    reason:      formData.get("reason"),
    description: formData.get("description") ?? undefined,
    targetType:  formData.get("targetType") ?? "profile",
    targetRef:   formData.get("targetRef") ?? undefined,
    contentSnapshot: formData.get("contentSnapshot") ?? undefined,
  });

  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid report.");
  }

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  if (user.id === parsed.data.reportedId) {
    return fail("You cannot report yourself.");
  }

  const { error } = await client.from("reports").insert({
    reporter_id:      user.id,
    reported_id:     parsed.data.reportedId,
    reason:           parsed.data.reason,
    description:      parsed.data.description || null,
    target_type:      parsed.data.targetType,
    target_ref:       parsed.data.targetRef || null,
    content_snapshot: parsed.data.contentSnapshot || null,
  });

  if (error) return fail(error.message);
  return {
    success: true,
    error: "",
    message: "Report submitted. Our moderation team will review it. Thank you for keeping NasCon safe.",
  };
}

// ─── Block a user ─────────────────────────────────────────────────────────────

export async function blockUser(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const blockedId = formData.get("blockedId")?.toString();
  if (!blockedId) return fail("Missing user ID.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  if (user.id === blockedId) return fail("You cannot block yourself.");

  const { error } = await client.from("blocks").insert({
    blocker_id: user.id,
    blocked_id: blockedId,
  });

  if (error) {
    if (error.code === "23505") {
      return { success: true, error: "", message: "User is already blocked." };
    }
    return fail(error.message);
  }

  return { success: true, error: "", message: "User blocked." };
}

// ─── Unblock a user ───────────────────────────────────────────────────────────

export async function unblockUser(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const blockedId = formData.get("blockedId")?.toString();
  if (!blockedId) return fail("Missing user ID.");

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  const { error } = await client
    .from("blocks")
    .delete()
    .eq("blocker_id", user.id)
    .eq("blocked_id", blockedId);

  if (error) return fail(error.message);
  return { success: true, error: "", message: "User unblocked." };
}

// ─── Get my blocked list (with minimal profile info) ──────────────────────────

export interface BlockedUser {
  id: string;
  displayName: string;
  blockedAt: string;
  primaryPhotoUrl: string | null;
}

export async function getMyBlockedUsers(): Promise<BlockedUser[]> {
  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: blocks } = await client
    .from("blocks")
    .select("blocked_id, created_at")
    .eq("blocker_id", user.id);

  if (!blocks || blocks.length === 0) return [];

  type BlockRow = { blocked_id: string; created_at: string };
  const blockedIds = (blocks as BlockRow[]).map((b) => b.blocked_id);

  const { data: profiles } = await client
    .from("profiles")
    .select("id, display_name")
    .in("id", blockedIds);

  type ProfileRow = { id: string; display_name: string };
  const profileMap = new Map<string, ProfileRow>(
    (profiles ?? []).map((p: ProfileRow) => [p.id, p]),
  );

  const { data: photoRows } = await client
    .from("profile_photos")
    .select("profile_id, storage_path")
    .in("profile_id", blockedIds)
    .eq("is_primary", true);

  const photoMap = new Map<string, string>(
    (photoRows ?? []).map((r: { profile_id: string; storage_path: string }) => [
      r.profile_id, r.storage_path,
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

  return (blocks as BlockRow[])
    .map((b) => {
      const p = profileMap.get(b.blocked_id);
      if (!p) return null;
      return {
        id:              b.blocked_id,
        displayName:     p.display_name,
        blockedAt:       b.created_at,
        primaryPhotoUrl: signedMap.get(b.blocked_id) ?? null,
      };
    })
    .filter((b): b is BlockedUser => b !== null);
}

// ─── Check if I blocked a specific user ──────────────────────────────────────

export async function isUserBlockedByMe(userId: string): Promise<boolean> {
  const { client } = await db();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await client
    .from("blocks")
    .select("blocker_id")
    .eq("blocker_id", user.id)
    .eq("blocked_id", userId)
    .maybeSingle();

  return Boolean(data);
}

// ─── Submit an account appeal (suspension/ban) ─────────────────────────────────

export async function submitAppeal(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const message = formData.get("message")?.toString().trim();
  const appealType = formData.get("appealType")?.toString() ?? "suspension";

  if (!message || message.length < 20) {
    return fail("Please describe your appeal in at least 20 characters.");
  }

  const { supabase, client } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Not authenticated.");

  // Rate: only one pending appeal at a time
  const { data: existing } = await client
    .from("account_appeals")
    .select("id")
    .eq("profile_id", user.id)
    .eq("status", "pending")
    .maybeSingle();

  if (existing) {
    return fail("You already have a pending appeal. Please wait for it to be reviewed.");
  }

  const { error } = await client.from("account_appeals").insert({
    profile_id:  user.id,
    appeal_type: appealType === "ban" ? "ban" : "suspension",
    message,
  });

  if (error) return fail(error.message);
  return {
    success: true,
    error: "",
    message: "Appeal submitted. Our moderation team will review it within 48 hours.",
  };
}

// ─── Get my appeals ───────────────────────────────────────────────────────────

export async function getMyAppeals(): Promise<Array<{
  id: string;
  appealType: string;
  message: string;
  status: string;
  resolutionNote: string | null;
  createdAt: string;
}>> {
  const { client } = await db();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await client
    .from("account_appeals")
    .select("id, appeal_type, message, status, resolution_note, created_at")
    .eq("profile_id", user.id)
    .order("created_at", { ascending: false });

  return (data ?? []).map((a: {
    id: string; appeal_type: string; message: string;
    status: string; resolution_note: string | null; created_at: string;
  }) => ({
    id:            a.id,
    appealType:    a.appeal_type,
    message:       a.message,
    status:        a.status,
    resolutionNote: a.resolution_note,
    createdAt:     a.created_at,
  }));
}
