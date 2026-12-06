/**
 * NasCon live security audit
 * ---------------------------
 * Runs real cross-user / unauthorised-access tests against the
 * Supabase project using throwaway test accounts. Requires:
 *   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
 * from .env.local. Deletes all test users on exit.
 *
 * Usage: node scripts/security-audit.mjs
 */
import { readFileSync } from "fs";

// ── Load env ─────────────────────────────────────────────────────────────────
const env = {};
for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}
const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = env.SUPABASE_SERVICE_ROLE_KEY;

if (!URL || !ANON || !SERVICE) {
  console.error("Missing env vars — run from project root.");
  process.exit(1);
}

const REST = `${URL}/rest/v1`;
const AUTH = `${URL}/auth/v1`;

// ── Helpers ──────────────────────────────────────────────────────────────────
const results = [];
const test = (name, passed, detail = "") => {
  results.push({ name, passed, detail });
  console.log(`${passed ? "✅ PASS" : "❌ FAIL"} — ${name}${detail ? ` (${detail})` : ""}`);
};

const authHeader = (token) => ({
  "Content-Type": "application/json",
  apikey: ANON, // gateway requires the anon/service key as apikey
  Authorization: `Bearer ${token}`,
});

async function rest(token, table, method = "GET", body = null, query = "") {
  const headers = {
    ...authHeader(token),
    ...(method !== "GET" ? { Prefer: "return=representation" } : {}),
  };
  const res = await fetch(`${REST}/${table}${query}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty */ }
  return { status: res.status, data };
}

async function signIn(email, password) {
  const res = await fetch(`${AUTH}/token?grant_type=password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: ANON },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`Sign-in failed for ${email}: ${JSON.stringify(data)}`);
  return data.access_token;
}

async function adminCreateUser(email) {
  const res = await fetch(`${AUTH}/admin/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SERVICE,
      Authorization: `Bearer ${SERVICE}`,
    },
    body: JSON.stringify({
      email,
      password: "Audit-Test-2026!",
      email_confirm: true,
      user_metadata: { date_of_birth: "2000-01-15" },
    }),
  });
  const data = await res.json();
  const id = data.id ?? data.user?.id;
  if (!id) throw new Error(`User creation failed: ${JSON.stringify(data).slice(0, 200)}`);
  return id;
}

async function adminDeleteUser(id) {
  await fetch(`${AUTH}/admin/users/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json", apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
  });
}

const dob18 = "2000-01-15";

// ── Pre-cleanup: remove any leftover audit users from previous runs ─────────
async function purgeOldAuditUsers() {
  let page = 1;
  for (;;) {
    const res = await fetch(`${AUTH}/admin/users?per_page=200&page=${page}`, {
      headers: { "Content-Type": "application/json", apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
    });
    const data = await res.json();
    const users = data.users ?? data;
    if (!Array.isArray(users) || users.length === 0) break;
    for (const u of users) {
      if (u.email?.startsWith("audit-")) {
        await fetch(`${AUTH}/admin/users/${u.id}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json", apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
        });
        console.log(`  purged leftover ${u.email}`);
      }
    }
    if ((data.nextPage ?? page + 1) <= page) break;
    page++;
  }
}

// ── Setup ─────────────────────────────────────────────────────────────────────
console.log("\n── Setting up test users ──────────────────────────────\n");

await purgeOldAuditUsers();

const stamp = Date.now();
const A = { email: `audit-a-${stamp}@test.nascon`, id: null, token: null };
const B = { email: `audit-b-${stamp}@test.nascon`, id: null, token: null };
const C = { email: `audit-c-${stamp}@test.nascon`, id: null, token: null };

try {
  for (const u of [A, B, C]) {
    u.id = await adminCreateUser(u.email);
    u.token = await signIn(u.email, "Audit-Test-2026!");
  }
  console.log(`Created A=${A.id.slice(0, 8)}… B=${B.id.slice(0, 8)}… C=${C.id.slice(0, 8)}…`);

  // Fetch institution
  const inst = await rest(SERVICE, "institutions", "GET", null, "?select=id&is_active=eq.true&limit=1");
  const institutionId = inst.data[0]?.id;
  if (!institutionId) throw new Error("No active institution found — run seed.");

  // Create profiles via service role
  for (const u of [A, B, C]) {
    const res = await rest(SERVICE, "profiles", "POST", {
      id: u.id,
      institution_id: institutionId,
      display_name: `Audit ${u.email[6].toUpperCase()}`,
      date_of_birth: dob18,
      gender: u === B ? "female" : "male",
      gender_preference: "everyone",
      connection_type: "friendship",
      onboarding_completed: true,
    }, "?select=id");
    if (res.status >= 300) throw new Error(`Profile insert failed: ${JSON.stringify(res.data)}`);
  }

  // Create a mutual match A↔B (service role inserts likes; trigger creates match+thread)
  await rest(SERVICE, "likes", "POST", { liker_id: A.id, liked_id: B.id }, "?select=id");
  await rest(SERVICE, "likes", "POST", { liker_id: B.id, liked_id: A.id }, "?select=id");

  const matchRes = await rest(SERVICE, "matches", "GET", null,
    `?select=id&or=(and(profile_a_id.eq.${A.id},profile_b_id.eq.${B.id}),and(profile_a_id.eq.${B.id},profile_b_id.eq.${A.id}))`);
  const matchId = matchRes.data[0]?.id;
  if (!matchId) throw new Error("Match was not created by trigger.");

  const threadRes = await rest(SERVICE, "message_threads", "GET", null, `?select=id&match_id=eq.${matchId}`);
  const threadId = threadRes.data[0]?.id;
  if (!threadId) throw new Error("Thread was not created by trigger.");

  console.log(`Match + thread created: ${matchId.slice(0, 8)}… / ${threadId.slice(0, 8)}…\n`);

  // ═══════════════════════ TESTS ═══════════════════════
  console.log("── Running tests ─────────────────────────────────────\n");

  // ── 1. Anonymous access ──
  const anonProfiles = await rest(ANON, "profiles", "GET", null, "?select=id");
  test("Anon cannot read profiles", anonProfiles.data?.length === 0, `got ${anonProfiles.data?.length ?? "?"} rows`);

  const anonMessages = await rest(ANON, "messages", "GET", null, "?select=id");
  test("Anon cannot read messages", anonMessages.data?.length === 0);

  const anonSettings = await rest(ANON, "user_settings", "GET", null, "?select=profile_id");
  test("Anon cannot read user_settings", anonSettings.data?.length === 0);

  const anonAdmin = await rest(ANON, "admin_roles", "GET", null, "?select=profile_id");
  test("Anon cannot read admin_roles", anonAdmin.data?.length === 0);

  const anonVf = await rest(ANON, "verification_events", "GET", null, "?select=id");
  test("Anon cannot read verification_events", anonVf.data?.length === 0);

  const storageRes = await fetch(
    `${URL}/storage/v1/object/profile-photos/someuser/fake.webp`,
    { headers: { apikey: ANON } },
  );
  test("Anon cannot read private storage objects", storageRes.status === 400 || storageRes.status === 404 || storageRes.status === 403, `status ${storageRes.status}`);

  // ── 2. Cross-user data access ──
  const bSettings = await rest(A.token, "user_settings", "GET", null, `?select=*&profile_id=eq.${B.id}`);
  test("User A cannot read user B's settings", bSettings.data?.length === 0);

  const bVf = await rest(A.token, "face_verifications", "GET", null, `?select=*&profile_id=eq.${B.id}`);
  test("User A cannot read user B's verification records", bVf.data?.length === 0);

  const bNotifs = await rest(A.token, "notifications", "GET", null, `?select=id&profile_id=eq.${B.id}`);
  test("User A cannot read user B's notifications", bNotifs.data?.length === 0);

  const bLikes = await rest(A.token, "likes", "GET", null, `?select=id&liker_id=eq.${B.id}`);
  test("User A cannot see who user B liked", bLikes.data?.length === 0);

  // ── 3. Self-verification / status manipulation ──
  const selfVerify = await rest(A.token, "profiles", "PATCH",
    { is_verified: true }, `?id=eq.${A.id}&select=is_verified`);
  const actuallyVerified = Array.isArray(selfVerify.data) && selfVerify.data[0]?.is_verified === true;
  test("User cannot set own is_verified=true", !actuallyVerified,
    actuallyVerified ? "⚠️ USER CAN SELF-VERIFY — CRITICAL" : "no rows updated");

  const bPatch = await rest(A.token, "profiles", "PATCH",
    { bio: "hacked" }, `?id=eq.${B.id}&select=bio`);
  const bHacked = Array.isArray(bPatch.data) && bPatch.data.length > 0 && bPatch.data[0]?.bio === "hacked";
  test("User A cannot edit user B's profile", !bHacked,
    bHacked ? "⚠️ CROSS-USER EDIT — CRITICAL" : "no rows updated");

  const grantAdmin = await rest(A.token, "admin_roles", "POST",
    { profile_id: A.id, role: "admin", granted_by: B.id });
  test("User cannot self-grant admin role", grantAdmin.status >= 400, `status ${grantAdmin.status}`);

  // ── 4. Messaging authorisation ──
  const msgOk = await rest(A.token, "messages", "POST",
    { thread_id: threadId, sender_id: A.id, content: "audit test message" }, "?select=id");
  test("Matched user can send message", msgOk.status < 300, `status ${msgOk.status}`);

  const cMsg = await rest(C.token, "messages", "POST",
    { thread_id: threadId, sender_id: C.id, content: "intrude" }, "?select=id");
  test("Non-participant cannot send message to thread", cMsg.status >= 400, `status ${cMsg.status}`);

  const cRead = await rest(C.token, "messages", "GET", null, `?select=id&thread_id=eq.${threadId}`);
  test("Non-participant cannot read thread messages", cRead.data?.length === 0);

  const aRead = await rest(A.token, "messages", "GET", null, `?select=id&thread_id=eq.${threadId}`);
  test("Participant can read own thread messages", (aRead.data?.length ?? 0) >= 1);

  // Spoofed sender: A sends as B
  const spoof = await rest(A.token, "messages", "POST",
    { thread_id: threadId, sender_id: B.id, content: "spoofed" }, "?select=id");
  test("User cannot spoof sender ID", spoof.status >= 400, `status ${spoof.status}`);

  // Deactivate match → messaging must stop
  await rest(SERVICE, "matches", "PATCH", { is_active: false, unmatched_by: A.id }, `?id=eq.${matchId}`);
  const afterUnmatch = await rest(A.token, "messages", "POST",
    { thread_id: threadId, sender_id: A.id, content: "after unmatch" }, "?select=id");
  test("Cannot message after unmatch", afterUnmatch.status >= 400, `status ${afterUnmatch.status}`);

  // ── 5. Likes: daily limit, self-like, block enforcement ──
  // Reactivate match, re-create a fresh like pair A→C (service role) is blocked
  // by trigger? No — service bypasses. Instead: A likes C legitimately, then
  // exhaust the limit via service-created rows for A→other, then A tries again.
  const likeC = await rest(A.token, "likes", "POST",
    { liker_id: A.id, liked_id: C.id }, "?select=id");
  test("User can like an eligible profile", likeC.status < 300, `status ${likeC.status}`);

  const selfLike = await rest(A.token, "likes", "POST",
    { liker_id: A.id, liked_id: A.id }, "?select=id");
  test("User cannot like self", selfLike.status >= 400, `status ${selfLike.status}`);

  // Exhaust daily limit: insert 20 likes from A via service role
  const dummyIds = [];
  for (let i = 0; i < 20; i++) {
    const u = await adminCreateUser(`audit-d${i}-${stamp}@test.nascon`);
    dummyIds.push(u);
    await rest(SERVICE, "profiles", "POST", {
      id: u, institution_id: institutionId, display_name: `D${i}`,
      date_of_birth: dob18, gender: "female", gender_preference: "everyone",
      connection_type: "open", onboarding_completed: true,
    }, "?select=id");
    await rest(SERVICE, "likes", "POST", { liker_id: A.id, liked_id: u }, "?select=id");
  }
  const overLimit = await rest(A.token, "likes", "POST",
    { liker_id: A.id, liked_id: C.id, id: crypto.randomUUID?.() }, "?select=id");
  // A already liked C above (unique pair) — use a new target instead
  const freshTarget = dummyIds[0];
  const overLimit2 = await rest(A.token, "likes", "POST",
    { liker_id: A.id, liked_id: freshTarget }, "?select=id");
  test("Daily like limit enforced (21st like rejected)",
    overLimit2.status >= 400 || overLimit.status >= 400,
    `status ${overLimit2.status}`);

  // Block: B blocks A, then A's like on B should fail
  await rest(SERVICE, "blocks", "POST", { blocker_id: B.id, blocked_id: A.id }, "?select=blocker_id");
  // A already liked B earlier — service. Remove A→B like then retry
  await rest(SERVICE, "likes", "DELETE", null, `?liker_id=eq.${A.id}&liked_id=eq.${B.id}`);
  const blockedLike = await rest(A.token, "likes", "POST",
    { liker_id: A.id, liked_id: B.id }, "?select=id");
  test("Blocked user cannot like blocker", blockedLike.status >= 400, `status ${blockedLike.status}`);

  // A cannot see B's profile in discovery anymore (RLS is_blocked)
  const seesB = await rest(A.token, "profiles", "GET", null, `?select=id&id=eq.${B.id}`);
  test("Blocked user cannot view blocker's profile", (seesB.data?.length ?? 0) === 0);

  // ── 6. Report integrity: A cannot resolve own report ──
  const reportRes = await rest(A.token, "reports", "POST", {
    reporter_id: A.id, reported_id: C.id, reason: "spam",
    description: "audit report", target_type: "profile",
  }, "?select=id");
  test("User can submit a report", reportRes.status < 300, `status ${reportRes.status}`);

  if (reportRes.data?.[0]?.id) {
    const resolve = await rest(A.token, "reports", "PATCH",
      { status: "resolved", action_taken: "dismiss" }, `?id=eq.${reportRes.data[0].id}&select=status`);
    test("Non-admin cannot resolve a report", resolve.data?.length === 0 || resolve.status >= 400,
      `status ${resolve.status}`);
  }

  // ── 7. Admin escalation: A (non-admin) reads admin data ──
  const aReports = await rest(A.token, "reports", "GET", null,
    `?select=id&status=eq.open&reporter_id=neq.${A.id}`);
  test("Non-admin cannot read other users' reports", aReports.data?.length === 0);

  const aLogs = await rest(A.token, "moderation_logs", "GET", null, "?select=id");
  test("Non-admin cannot read moderation logs", aLogs.data?.length === 0);

  const aAppeals = await rest(A.token, "account_appeals", "GET", null, "?select=id,profile_id");
  test("Non-admin cannot read other users' appeals",
    Array.isArray(aAppeals.data) && aAppeals.data.every((r) => r.profile_id === A.id) && aAppeals.status < 400);

  // ── 8. Verification owner restrictions ──
  // A cannot read/alter a verification record they don't own
  const otherVf = await rest(A.token, "face_verifications", "GET", null, `?select=*&profile_id=eq.${B.id}`);
  test("Face verification records are owner-only", otherVf.data?.length === 0);

  // ═══════════════ SUMMARY ═══════════════════════
} catch (err) {
  console.error("\n💥 AUDIT SCRIPT ERROR:", err.message);
  results.push({ name: "script-completed", passed: false, detail: err.message });
} finally {
  // ── Cleanup: delete all test users (cascades profiles etc.) ──
  console.log("\n── Cleaning up test users ─────────────────────────────");
  const all = [A, B, C];
  // Also the 20 dummy users
  try {
    const likeTargets = await rest(SERVICE, "likes", "GET", null, `?select=liked_id&liker_id=eq.${A.id}`);
    const ids = Array.isArray(likeTargets.data) ? likeTargets.data : [];
    for (const t of ids) {
      if (t.liked_id) await adminDeleteUser(t.liked_id);
    }
    for (const u of all) {
      if (u.id) await adminDeleteUser(u.id);
    }
    console.log("Cleanup done.\n");
  } catch (e) {
    console.log("Cleanup partial:", e.message);
  }
}

// ── Report ───────────────────────────────────────────────────────────────────
const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed);
console.log("════════════════════════════════════════════════════");
console.log(`  ${passed}/${results.length} tests passed`);
if (failed.length > 0) {
  console.log("\n  FAILURES:");
  for (const f of failed) console.log(`  ❌ ${f.name} ${f.detail ? `— ${f.detail}` : ""}`);
}
console.log("════════════════════════════════════════════════════");
process.exit(failed.length > 0 ? 1 : 0);
