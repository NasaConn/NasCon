"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FormState } from "@/types/app";

const fail = (error: string): FormState => ({ success: false, error });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function db(): Promise<{ supabase: Awaited<ReturnType<typeof createClient>>; client: any }> {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { supabase, client: supabase as any };
}
/**
 * Guard: throws when the current session is not an admin/moderator.
 * Role checks ALWAYS run server-side here — the UI never gates alone.
 * Returns the admin's profile id for audit logging.
 */
async function requireAdmin(role: "admin" | "moderator" = "moderator"): Promise<string> {
  const { supabase } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  // Role check via the session (RLS-enforced admin_roles: self read)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: roles } = await (supabase as any)
    .from("admin_roles")
    .select("role")
    .eq("profile_id", user.id)
    .maybeSingle();

  const roleValue = (roles as { role: string } | null)?.role;
  if (!roleValue || (role !== "admin" && roleValue !== "admin" && roleValue !== role)) {
    throw new Error("Forbidden — administrator access required.");
  }
  return user.id;
}

/** Service-role client for mutations that bypass RLS after the guard passes. */
function serviceDb(): SupabaseAny {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return createAdminClient() as any;
}

/** Loose client type — bypasses broken generic inference on stubs. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseAny = any;

/** Write an audit log row. */
async function logAction(entry: {
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  targetProfileId?: string | null;
  notes?: string | null;
}): Promise<void> {
  const admin = serviceDb();
  await admin.from("moderation_logs").insert({
    actor_profile_id: entry.actorId,
    action:           entry.action,
    target_type:      entry.targetType,
    target_id:        entry.targetId,
    target_profile_id: entry.targetProfileId ?? null,
    notes:            entry.notes ?? null,
  });
}

// ─── Dashboard stats ──────────────────────────────────────────────────────────

export interface AdminStats {
  openReports: number;
  resolvedReports: number;
  suspendedUsers: number;
  bannedUsers: number;
  totalUsers: number;
  activeUsers: number;
  totalMatches: number;
  pendingAppeals: number;
}

export async function getAdminStats(): Promise<AdminStats | null> {
  try {
    await requireAdmin();
  } catch {
    return null;
  }

  const admin = serviceDb();

  const count = async (table: string, filters: Record<string, unknown> = {}) => {
    let q = admin.from(table).select("id", { count: "exact", head: true });
    for (const [col, val] of Object.entries(filters)) {
      q = q.eq(col, val);
    }
    const { count: c } = await q;
    return c ?? 0;
  };

  const [
    openReports, resolvedReports, suspended, banned,
    totalUsers, activeUsers, totalMatches, pendingAppeals,
  ] = await Promise.all([
    count("reports", { status: "open" }),
    count("reports", { status: "resolved" }),
    count("profiles", { is_suspended: true }),
    count("profiles", { is_banned: true }),
    count("profiles"),
    count("profiles", { is_active: true }),
    count("matches", { is_active: true }),
    count("account_appeals", { status: "pending" }),
  ]);

  return { openReports, resolvedReports, suspendedUsers: suspended, bannedUsers: banned, totalUsers, activeUsers, totalMatches, pendingAppeals };
}

// ─── Report queue ─────────────────────────────────────────────────────────────

export interface AdminReport {
  id: string;
  reporterId: string;
  reportedId: string;
  reportedName: string | null;
  reporterName: string | null;
  reason: string;
  description: string | null;
  status: string;
  targetType: string;
  targetRef: string | null;
  contentSnapshot: string | null;
  createdAt: string;
  actionTaken: string | null;
}

export async function getReports(status = "open"): Promise<AdminReport[]> {
  try { await requireAdmin(); } catch { return []; }

  const admin = serviceDb();
  const { data: rows } = await admin
    .from("reports")
    .select("id, reporter_id, reported_id, reason, description, status, target_type, target_ref, content_snapshot, created_at, action_taken")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!rows) return [];

  const reportedIds = (rows as Array<{ reported_id: string }>).map((r) => r.reported_id);
  const reporterIds = (rows as Array<{ reporter_id: string }>).map((r) => r.reporter_id);

  const { data: profileRows } = await admin
    .from("profiles")
    .select("id, display_name")
    .in("id", [...new Set([...reportedIds, ...reporterIds])]);

  type P = { id: string; display_name: string };
  const nameMap = new Map<string, string>(
    (profileRows ?? []).map((p: P) => [p.id, p.display_name]),
  );

  return (rows as Array<Record<string, string | null | undefined>>).map((r) => ({
    id: r["id"] as string,
    reporterId: r["reporter_id"] as string,
    reportedId: r["reported_id"] as string,
    reportedName: nameMap.get(r["reported_id"] as string) ?? null,
    reporterName: nameMap.get(r["reporter_id"] as string) ?? null,
    reason: r["reason"] as string,
    description: (r["description"] ?? null) as string | null,
    status: r["status"] as string,
    targetType: (r["target_type"] as string) ?? "profile",
    targetRef: (r["target_ref"] ?? null) as string | null,
    contentSnapshot: (r["content_snapshot"] ?? null) as string | null,
    createdAt: r["created_at"] as string,
    actionTaken: (r["action_taken"] ?? null) as string | null,
  }));
}

// ─── Resolve a report ─────────────────────────────────────────────────────────

export async function resolveReport(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const reportId = formData.get("reportId")?.toString();
  const action = formData.get("action")?.toString();
  const notes = formData.get("notes")?.toString() || null;

  if (!reportId || !action) return fail("Missing report ID or action.");

  let adminId: string;
  try { adminId = await requireAdmin(); } catch (e) {
    return fail(e instanceof Error ? e.message : "Forbidden.");
  }

  if (!["dismiss", "warn", "suspend", "ban", "unban"].includes(action)) {
    return fail("Invalid action.");
  }

  const admin = serviceDb();

  // Fetch the report (service role)
  const { data: report } = await admin
    .from("reports")
    .select("id, reported_id, status")
    .eq("id", reportId)
    .maybeSingle();

  if (!report) return fail("Report not found.");
  const rep = report as { id: string; reported_id: string; status: string };

  if (rep.status === "resolved") return fail("Report already resolved.");

  // Apply the action to the reported user
  const now = new Date().toISOString();
  if (action === "suspend") {
    await admin.from("profiles")
      .update({ is_suspended: true, suspension_reason: notes ?? "Community guidelines violation" })
      .eq("id", rep.reported_id);
  } else if (action === "ban") {
    await admin.from("profiles")
      .update({ is_banned: true, is_active: false, ban_reason: notes ?? "Terms violation" })
      .eq("id", rep.reported_id);
  } else if (action === "unban") {
    await admin.from("profiles")
      .update({ is_banned: false, is_active: true, is_suspended: false, ban_reason: null, suspension_reason: null })
      .eq("id", rep.reported_id);
  }

  // Update the report
  const { error: updateError } = await admin
    .from("reports")
    .update({
      status: "resolved",
      reviewed_by: adminId,
      reviewed_at: now,
      action_taken: action,
      resolution_notes: notes,
    })
    .eq("id", reportId);

  if (updateError) return fail(updateError.message);

  // Audit log
  await logAction({
    actorId: adminId,
    action: "report_resolve",
    targetType: "report",
    targetId: reportId,
    targetProfileId: rep.reported_id,
    notes: `action=${action}${notes ? `; ${notes}` : ""}`,
  });

  return { success: true, error: "", message: `Report resolved (${action}).` };
}

// ─── Search users ──────────────────────────────────────────────────────────────

export interface AdminUserRow {
  id: string;
  displayName: string;
  email: string | null;
  institution: string | null;
  isActive: boolean;
  isSuspended: boolean;
  isBanned: boolean;
  isVerified: boolean;
  createdAt: string;
}

export async function searchUsers(
  query: string,
  filter: "all" | "suspended" | "banned" = "all",
): Promise<AdminUserRow[]> {
  try { await requireAdmin(); } catch { return []; }

  const admin = serviceDb();

  let q = admin
    .from("profiles")
    .select(`
      id, display_name, is_active, is_suspended, is_banned, is_verified, created_at,
      institutions ( name, short_name )
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  if (filter === "suspended") q = q.eq("is_suspended", true);
  if (filter === "banned") q = q.eq("is_banned", true);
  if (query && query.trim()) {
    q = q.ilike("display_name", `%${query.trim()}%`);
  }

  const { data: rows } = await q;
  if (!rows) return [];

  return (rows as Array<Record<string, unknown>>).map((r) => {
    const inst = r["institutions"] as { name: string; short_name: string | null } | null;
    return {
      id: r["id"] as string,
      displayName: r["display_name"] as string,
      email: null,
      institution: inst ? (inst.short_name ?? inst.name) : null,
      isActive: r["is_active"] as boolean,
      isSuspended: r["is_suspended"] as boolean,
      isBanned: r["is_banned"] as boolean,
      isVerified: r["is_verified"] as boolean,
      createdAt: r["created_at"] as string,
    };
  });
}

// ─── User detail (admin) ──────────────────────────────────────────────────────

export interface AdminUserDetail {
  id: string;
  displayName: string;
  bio: string | null;
  institution: string | null;
  department: string | null;
  level: number | null;
  gender: string;
  connectionType: string;
  isActive: boolean;
  isSuspended: boolean;
  isBanned: boolean;
  isVerified: boolean;
  banReason: string | null;
  suspensionReason: string | null;
  createdAt: string;
  reportCount: number;
}

export async function getAdminUserDetail(
  userId: string,
): Promise<AdminUserDetail | null> {
  try { await requireAdmin(); } catch { return null; }

  const admin = serviceDb();

  const { data: p } = await admin
    .from("profiles")
    .select(`
      id, display_name, bio, level, gender, connection_type,
      is_active, is_suspended, is_banned, is_verified, ban_reason, suspension_reason, created_at,
      institutions ( name, short_name ),
      departments ( name )
    `)
    .eq("id", userId)
    .maybeSingle();

  if (!p) return null;
  const row = p as Record<string, unknown>;

  const { count: reportCount } = await admin
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("reported_id", userId);

  const inst = row["institutions"] as { name: string; short_name: string | null } | null;
  const dept = row["departments"] as { name: string } | null;

  return {
    id: row["id"] as string,
    displayName: row["display_name"] as string,
    bio: (row["bio"] as string | null) ?? null,
    institution: inst ? (inst.short_name ?? inst.name) : null,
    department: dept?.name ?? null,
    level: (row["level"] as number | null) ?? null,
    gender: row["gender"] as string,
    connectionType: row["connection_type"] as string,
    isActive: row["is_active"] as boolean,
    isSuspended: row["is_suspended"] as boolean,
    isBanned: row["is_banned"] as boolean,
    isVerified: row["is_verified"] as boolean,
    banReason: (row["ban_reason"] as string | null) ?? null,
    suspensionReason: (row["suspension_reason"] as string | null) ?? null,
    createdAt: row["created_at"] as string,
    reportCount: reportCount ?? 0,
  };
}

// ─── Suspend / unsuspend ──────────────────────────────────────────────────────

export async function setUserSuspension(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = formData.get("userId")?.toString();
  const suspend = formData.get("suspend") === "true";
  const reason = formData.get("reason")?.toString() || null;

  if (!userId) return fail("Missing user ID.");

  let adminId: string;
  try { adminId = await requireAdmin(); } catch (e) {
    return fail(e instanceof Error ? e.message : "Forbidden.");
  }

  const admin = serviceDb();
  const { error } = await admin.from("profiles")
    .update({
      is_suspended: suspend,
      suspension_reason: suspend ? (reason ?? "Community guidelines violation") : null,
    })
    .eq("id", userId);

  if (error) return fail(error.message);

  await logAction({
    actorId: adminId,
    action: suspend ? "suspend" : "unsuspend",
    targetType: "user",
    targetId: userId,
    targetProfileId: userId,
    notes: reason,
  });

  return {
    success: true,
    error: "",
    message: suspend ? "User suspended." : "User unsuspended.",
  };
}

// ─── Ban / unban ───────────────────────────────────────────────────────────────

export async function setUserBan(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = formData.get("userId")?.toString();
  const ban = formData.get("ban") === "true";
  const reason = formData.get("reason")?.toString() || null;

  if (!userId) return fail("Missing user ID.");

  let adminId: string;
  try { adminId = await requireAdmin(); } catch (e) {
    return fail(e instanceof Error ? e.message : "Forbidden.");
  }

  const admin = serviceDb();
  const updates: Record<string, unknown> = ban
    ? { is_banned: true, is_active: false, ban_reason: reason ?? "Terms of Use violation" }
    : { is_banned: false, is_active: true, is_suspended: false, ban_reason: null, suspension_reason: null };

  const { error } = await admin.from("profiles")
    .update(updates)
    .eq("id", userId);

  if (error) return fail(error.message);

  await logAction({
    actorId: adminId,
    action: ban ? "ban" : "unban",
    targetType: "user",
    targetId: userId,
    targetProfileId: userId,
    notes: reason,
  });

  return {
    success: true,
    error: "",
    message: ban ? "User banned." : "User restored.",
  };
}

// ─── Appeals queue ──────────────────────────────────────────────────────────────

export interface AdminAppeal {
  id: string;
  profileId: string;
  displayName: string;
  appealType: string;
  message: string;
  status: string;
  createdAt: string;
  isBanned: boolean;
  isSuspended: boolean;
}

export async function getAppeals(
  status = "pending",
): Promise<AdminAppeal[]> {
  try { await requireAdmin(); } catch { return []; }

  const admin = serviceDb();
  const { data: rows } = await admin
    .from("account_appeals")
    .select(`
      id, profile_id, appeal_type, message, status, created_at,
      profiles ( display_name, is_banned, is_suspended )
    `)
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(50);

  if (!rows) return [];

  return (rows as Array<Record<string, unknown>>).map((r) => {
    const p = r["profiles"] as {
      display_name: string; is_banned: boolean; is_suspended: boolean;
    } | null;
    return {
      id: r["id"] as string,
      profileId: r["profile_id"] as string,
      displayName: p?.display_name ?? "Unknown",
      appealType: r["appeal_type"] as string,
      message: r["message"] as string,
      status: r["status"] as string,
      createdAt: r["created_at"] as string,
      isBanned: p?.is_banned ?? false,
      isSuspended: p?.is_suspended ?? false,
    };
  });
}

// ─── Resolve an appeal ─────────────────────────────────────────────────────────

export async function resolveAppeal(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const appealId = formData.get("appealId")?.toString();
  const outcome = formData.get("outcome")?.toString(); // upheld (restore user) | rejected
  const note = formData.get("note")?.toString() || null;

  if (!appealId || !outcome) return fail("Missing appeal ID or outcome.");

  let adminId: string;
  try { adminId = await requireAdmin(); } catch (e) {
    return fail(e instanceof Error ? e.message : "Forbidden.");
  }

  const admin = serviceDb();

  const { data: appeal } = await admin
    .from("account_appeals")
    .select("id, profile_id")
    .eq("id", appealId)
    .maybeSingle();

  if (!appeal) return fail("Appeal not found.");
  const ap = appeal as { id: string; profile_id: string };

  // Resolve the appeal
  const { error: appealError } = await admin
    .from("account_appeals")
    .update({
      status: outcome === "upheld" ? "upheld" : "rejected",
      resolved_by: adminId,
      resolved_at: new Date().toISOString(),
      resolution_note: note,
    })
    .eq("id", appealId);

  if (appealError) return fail(appealError.message);

  // If upheld → restore the user
  if (outcome === "upheld") {
    await admin.from("profiles")
      .update({
        is_banned: false, is_active: true, is_suspended: false,
        ban_reason: null, suspension_reason: null,
      })
      .eq("id", ap.profile_id);
  }

  await logAction({
    actorId: adminId,
    action: "appeal_resolve",
    targetType: "user",
    targetId: appealId,
    targetProfileId: ap.profile_id,
    notes: `outcome=${outcome}${note ? `; ${note}` : ""}`,
  });

  return {
    success: true,
    error: "",
    message: outcome === "upheld"
      ? "Appeal upheld — account restored."
      : "Appeal rejected.",
  };
}

// ─── Audit logs ────────────────────────────────────────────────────────────────

export interface AdminAuditLog {
  id: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  targetProfileId: string | null;
  notes: string | null;
  createdAt: string;
}

export async function getAuditLogs(): Promise<AdminAuditLog[]> {
  try { await requireAdmin(); } catch { return []; }

  const admin = serviceDb();
  const { data: rows } = await admin
    .from("moderation_logs")
    .select(`
      id, action, target_type, target_id, target_profile_id, notes, created_at,
      profiles!moderation_logs_actor_profile_id_fkey ( display_name )
    `)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!rows) return [];

  return (rows as Array<Record<string, unknown>>).map((r) => {
    const p = r["profiles"] as { display_name: string } | null;
    return {
      id: r["id"] as string,
      actorName: p?.display_name ?? "Unknown",
      action: r["action"] as string,
      targetType: r["target_type"] as string,
      targetId: r["target_id"] as string,
      targetProfileId: (r["target_profile_id"] as string | null) ?? null,
      notes: (r["notes"] as string | null) ?? null,
      createdAt: r["created_at"] as string,
    };
  });
}

// ─── Is the current user an admin? (for the nav link) ──────────────────────────

export async function amIAdmin(): Promise<boolean> {
  const { supabase } = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from("admin_roles")
    .select("role")
    .eq("profile_id", user.id)
    .maybeSingle();

  return Boolean(data);
}
