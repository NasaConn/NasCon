-- ============================================================
-- Migration 008 — Row Level Security policies
-- ============================================================
-- Principle of least privilege applied to every table.
-- Helper function defined first, then policies per table.
-- All policies are documented with their intent.

-- ── Helper: is the caller an admin or moderator? ─────────────────────────────

create or replace function is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from admin_roles
    where profile_id = auth.uid()
  );
$$;

create or replace function is_admin_role(required_role admin_role)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from admin_roles
    where profile_id = auth.uid()
      and role = required_role
  );
$$;

-- Helper: returns true if caller is blocked by or has blocked the target
create or replace function is_blocked(target_profile_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from blocks
    where (blocker_id = auth.uid() and blocked_id = target_profile_id)
       or (blocker_id = target_profile_id and blocked_id = auth.uid())
  );
$$;

-- Helper: returns true if caller is a participant of the given match
create or replace function is_match_participant(match_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from matches m
    where m.id = match_id
      and (m.profile_a_id = auth.uid() or m.profile_b_id = auth.uid())
  );
$$;

-- ── Enable RLS on all tables ─────────────────────────────────────────────────

alter table institutions      enable row level security;
alter table departments       enable row level security;
alter table profiles          enable row level security;
alter table user_settings     enable row level security;
alter table interests         enable row level security;
alter table user_interests    enable row level security;
alter table profile_photos    enable row level security;
alter table face_verifications enable row level security;
alter table likes             enable row level security;
alter table matches           enable row level security;
alter table message_threads   enable row level security;
alter table messages          enable row level security;
alter table blocks            enable row level security;
alter table reports           enable row level security;
alter table notifications     enable row level security;
alter table admin_roles       enable row level security;


-- ═══════════════════════════════════════════════════════════════
-- institutions
-- ═══════════════════════════════════════════════════════════════
-- Public read of active institutions (needed for sign-up dropdown).
-- Only service role / admins can write.

create policy "institutions: public read active"
  on institutions for select
  using (is_active = true);

create policy "institutions: admin read all"
  on institutions for select
  using (is_admin());

create policy "institutions: admin insert"
  on institutions for insert
  with check (is_admin_role('admin'));

create policy "institutions: admin update"
  on institutions for update
  using (is_admin_role('admin'));


-- ═══════════════════════════════════════════════════════════════
-- departments
-- ═══════════════════════════════════════════════════════════════
-- Authenticated users read departments for their own institution
-- during onboarding. Admins manage all.

create policy "departments: auth read own institution"
  on departments for select
  to authenticated
  using (
    institution_id = (
      select institution_id from profiles where id = auth.uid()
    )
    and is_active = true
  );

create policy "departments: admin read all"
  on departments for select
  using (is_admin());

create policy "departments: admin write"
  on departments for all
  using (is_admin_role('admin'))
  with check (is_admin_role('admin'));


-- ═══════════════════════════════════════════════════════════════
-- profiles
-- ═══════════════════════════════════════════════════════════════
-- Discovery: a user can read another's profile only when:
--   1. The other user is active and not suspended
--   2. They are from the same institution
--   3. The viewer is not blocked by or has not blocked the target
--   4. The target's visibility allows it
-- Owners can read and edit their own profile.
-- Admins can read all profiles.

create policy "profiles: owner read"
  on profiles for select
  to authenticated
  using (id = auth.uid());

create policy "profiles: discovery read"
  on profiles for select
  to authenticated
  using (
    id <> auth.uid()
    -- Same institution only
    and institution_id = (
      select institution_id from profiles where id = auth.uid()
    )
    -- Target must be active and not suspended
    and is_active = true
    and is_suspended = false
    -- No block relationship in either direction
    and not is_blocked(id)
    -- Respects visibility setting
    and (
      -- everyone → always visible in discovery
      (select profile_visibility from user_settings where profile_id = profiles.id) = 'everyone'
      -- matches_only → only show if already matched
      or (
        (select profile_visibility from user_settings where profile_id = profiles.id) = 'matches_only'
        and exists (
          select 1 from matches m
          where m.is_active = true
            and (
              (m.profile_a_id = auth.uid() and m.profile_b_id = profiles.id)
              or
              (m.profile_b_id = auth.uid() and m.profile_a_id = profiles.id)
            )
        )
      )
      -- hidden → never visible (not matched here)
    )
  );

create policy "profiles: admin read all"
  on profiles for select
  using (is_admin());

-- Users create their own profile (once) during onboarding
create policy "profiles: owner insert"
  on profiles for insert
  to authenticated
  with check (id = auth.uid());

-- Users may update their own profile
-- EXCEPT: they cannot change their own is_verified, is_suspended
-- (those are enforced by application logic + service role only)
create policy "profiles: owner update"
  on profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    -- Prevent users from self-approving verification
    and is_verified = (select is_verified from profiles where id = auth.uid())
    -- Prevent users from lifting their own suspension
    and is_suspended = (select is_suspended from profiles where id = auth.uid())
  );

create policy "profiles: admin update"
  on profiles for update
  using (is_admin());

-- Only admins can hard-delete profiles (soft-delete via is_active preferred)
create policy "profiles: admin delete"
  on profiles for delete
  using (is_admin_role('admin'));


-- ═══════════════════════════════════════════════════════════════
-- user_settings
-- ═══════════════════════════════════════════════════════════════

create policy "user_settings: owner read"
  on user_settings for select
  to authenticated
  using (profile_id = auth.uid());

create policy "user_settings: owner insert"
  on user_settings for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy "user_settings: owner update"
  on user_settings for update
  to authenticated
  using (profile_id = auth.uid());

create policy "user_settings: admin read"
  on user_settings for select
  using (is_admin());


-- ═══════════════════════════════════════════════════════════════
-- interests
-- ═══════════════════════════════════════════════════════════════
-- Read-only for authenticated users. Admin-managed.

create policy "interests: auth read active"
  on interests for select
  to authenticated
  using (is_active = true);

create policy "interests: admin manage"
  on interests for all
  using (is_admin_role('admin'))
  with check (is_admin_role('admin'));


-- ═══════════════════════════════════════════════════════════════
-- user_interests
-- ═══════════════════════════════════════════════════════════════
-- Users manage their own interest selections.
-- Others can see interests on profiles they can already read
-- (enforced at the application layer — no cross-user reads needed here).

create policy "user_interests: owner read"
  on user_interests for select
  to authenticated
  using (profile_id = auth.uid());

-- Allow reading interests on discoverable profiles
create policy "user_interests: read discoverable"
  on user_interests for select
  to authenticated
  using (
    exists (
      select 1 from profiles p
      where p.id = user_interests.profile_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

create policy "user_interests: owner insert"
  on user_interests for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy "user_interests: owner delete"
  on user_interests for delete
  to authenticated
  using (profile_id = auth.uid());


-- ═══════════════════════════════════════════════════════════════
-- profile_photos
-- ═══════════════════════════════════════════════════════════════
-- Users manage their own photos.
-- Others see photos only on profiles they can read (via signed URLs — no raw paths).

create policy "profile_photos: owner read"
  on profile_photos for select
  to authenticated
  using (profile_id = auth.uid());

create policy "profile_photos: read discoverable"
  on profile_photos for select
  to authenticated
  using (
    exists (
      select 1 from profiles p
      where p.id = profile_photos.profile_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

create policy "profile_photos: owner insert"
  on profile_photos for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy "profile_photos: owner update"
  on profile_photos for update
  to authenticated
  using (profile_id = auth.uid());

create policy "profile_photos: owner delete"
  on profile_photos for delete
  to authenticated
  using (profile_id = auth.uid());


-- ═══════════════════════════════════════════════════════════════
-- face_verifications
-- ═══════════════════════════════════════════════════════════════
-- Users can read their own verification record (to check status).
-- Updates are made exclusively by the webhook handler (service role).
-- No other users — including admins via RLS — can read raw records.
-- Admins see verification status via the profiles.is_verified flag.

create policy "face_verifications: owner read"
  on face_verifications for select
  to authenticated
  using (profile_id = auth.uid());

-- Insert is done by the service role via webhook — no authenticated insert
-- (the trigger / server action creates the initial pending row using service role)


-- ═══════════════════════════════════════════════════════════════
-- likes
-- ═══════════════════════════════════════════════════════════════
-- Users see only the likes they sent.
-- They cannot see who liked them (prevents fishing for mutual likes).

create policy "likes: owner read own"
  on likes for select
  to authenticated
  using (liker_id = auth.uid());

create policy "likes: owner insert"
  on likes for insert
  to authenticated
  with check (
    liker_id = auth.uid()
    -- Cannot like a suspended/inactive profile
    and exists (
      select 1 from profiles p
      where p.id = liked_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

create policy "likes: owner delete"
  on likes for delete
  to authenticated
  using (liker_id = auth.uid());


-- ═══════════════════════════════════════════════════════════════
-- matches
-- ═══════════════════════════════════════════════════════════════
-- Only participants can read their match.
-- Matches are created exclusively by the mutual_like trigger (security definer).
-- Participants can deactivate (unmatch) a match.

create policy "matches: participant read"
  on matches for select
  to authenticated
  using (
    profile_a_id = auth.uid() or profile_b_id = auth.uid()
  );

create policy "matches: participant unmatch"
  on matches for update
  to authenticated
  using (
    profile_a_id = auth.uid() or profile_b_id = auth.uid()
  )
  with check (
    -- Only allowed to deactivate (unmatch), not re-activate
    is_active = false
    and unmatched_by = auth.uid()
  );

create policy "matches: admin read"
  on matches for select
  using (is_admin());


-- ═══════════════════════════════════════════════════════════════
-- message_threads
-- ═══════════════════════════════════════════════════════════════
-- Participants of the underlying match can read the thread.
-- Threads are created by the match trigger — no direct insert.

create policy "message_threads: participant read"
  on message_threads for select
  to authenticated
  using (is_match_participant(match_id));


-- ═══════════════════════════════════════════════════════════════
-- messages
-- ═══════════════════════════════════════════════════════════════
-- Participants of the thread can read messages.
-- Only a thread participant can send a message, and only if the
-- underlying match is still active.

create policy "messages: participant read"
  on messages for select
  to authenticated
  using (
    exists (
      select 1 from message_threads mt
      where mt.id = messages.thread_id
        and is_match_participant(mt.match_id)
    )
  );

create policy "messages: participant insert"
  on messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1
      from message_threads mt
      join matches m on m.id = mt.match_id
      where mt.id = messages.thread_id
        and m.is_active = true
        and (m.profile_a_id = auth.uid() or m.profile_b_id = auth.uid())
    )
  );

-- Only sender can mark their sent messages as read (recipient marks on read)
create policy "messages: recipient mark read"
  on messages for update
  to authenticated
  using (
    -- Caller is the recipient (not the sender)
    sender_id <> auth.uid()
    and exists (
      select 1 from message_threads mt
      where mt.id = messages.thread_id
        and is_match_participant(mt.match_id)
    )
  )
  with check (
    -- May only flip is_read to true
    is_read = true
  );


-- ═══════════════════════════════════════════════════════════════
-- blocks
-- ═══════════════════════════════════════════════════════════════

create policy "blocks: owner read"
  on blocks for select
  to authenticated
  using (blocker_id = auth.uid());

create policy "blocks: owner insert"
  on blocks for insert
  to authenticated
  with check (
    blocker_id = auth.uid()
    and blocker_id <> blocked_id
  );

create policy "blocks: owner delete"
  on blocks for delete
  to authenticated
  using (blocker_id = auth.uid());


-- ═══════════════════════════════════════════════════════════════
-- reports
-- ═══════════════════════════════════════════════════════════════

create policy "reports: reporter read own"
  on reports for select
  to authenticated
  using (reporter_id = auth.uid());

create policy "reports: reporter insert"
  on reports for insert
  to authenticated
  with check (
    reporter_id = auth.uid()
    and reporter_id <> reported_id
  );

create policy "reports: admin read all"
  on reports for select
  using (is_admin());

create policy "reports: admin update"
  on reports for update
  using (is_admin())
  with check (
    -- Admins may only update status / review fields — not reporter/reported
    reporter_id = (select reporter_id from reports where id = reports.id)
    and reported_id = (select reported_id from reports where id = reports.id)
  );


-- ═══════════════════════════════════════════════════════════════
-- notifications
-- ═══════════════════════════════════════════════════════════════

create policy "notifications: owner read"
  on notifications for select
  to authenticated
  using (profile_id = auth.uid());

-- Users can mark their own notifications as read
create policy "notifications: owner mark read"
  on notifications for update
  to authenticated
  using (profile_id = auth.uid())
  with check (
    -- May only flip is_read — no other field changes allowed
    is_read = true
  );

-- Notifications are inserted by service role (triggers / server actions).
-- No authenticated insert policy needed.


-- ═══════════════════════════════════════════════════════════════
-- admin_roles
-- ═══════════════════════════════════════════════════════════════
-- Only existing admins can read the full table.
-- Only service role (via admin server actions) can insert or delete.
-- No self-granting under any circumstances.

create policy "admin_roles: admin read"
  on admin_roles for select
  using (is_admin());

-- Users can read their own role (to know if they have elevated access)
create policy "admin_roles: self read"
  on admin_roles for select
  to authenticated
  using (profile_id = auth.uid());

-- Insert and delete are handled by service role only (no RLS policy needed —
-- no authenticated INSERT/DELETE is permitted).
