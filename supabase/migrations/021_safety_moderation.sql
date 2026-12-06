-- ============================================================
-- Migration 021 — Safety, reporting, moderation
-- ============================================================

-- ── 1. Rebuild report_reason enum with the full category set ────────────────

do $$ begin
  create type report_reason_new as enum (
    'fake_profile',
    'impersonation',
    'harassment',
    'inappropriate',
    'spam',
    'scam',
    'threats',
    'underage',
    'other'
  );
exception when duplicate_object then null;
end $$;

alter table reports
  alter column reason drop default;

alter table reports
  alter column reason type report_reason_new
  using (
    case reason::text
      when 'fake'           then 'fake_profile'::report_reason_new
      when 'inappropriate'  then 'inappropriate'::report_reason_new
      when 'harassment'     then 'harassment'::report_reason_new
      when 'spam'           then 'spam'::report_reason_new
      else 'other'::report_reason_new
    end
  );

drop type if exists report_reason;
alter type report_reason_new rename to report_reason;

alter table reports
  alter column reason set default 'other'::report_reason;

-- ── 2. Extend reports with targeting + resolution fields ─────────────────────

alter table reports
  add column if not exists target_type text not null default 'profile'
    check (target_type in ('profile', 'photo', 'message')),
  add column if not exists target_ref text,
  add column if not exists content_snapshot text,
  add column if not exists action_taken text,
  add column if not exists resolution_notes text;

comment on column reports.content_snapshot
  is 'Snapshot of the reported content (message/photo context) — avoids granting admins conversation access.';
comment on column reports.target_type
  is 'profile | photo | message';
comment on column reports.target_ref
  is 'Photo ID or message ID being reported (null for whole-profile reports).';

-- ── 3. Ban / suspension fields on profiles ────────────────────────────────────

alter table profiles
  add column if not exists is_banned boolean not null default false,
  add column if not exists ban_reason text,
  add column if not exists suspension_reason text;

comment on column profiles.is_banned is 'Permanently removed users. Cannot sign in to the app.';

-- ── 4. Moderation audit log ─────────────────────────────────────────────────

create table if not exists moderation_logs (
  id              uuid        primary key default extensions.uuid_generate_v4(),
  actor_profile_id uuid       not null,   -- FK below
  action          text        not null,   -- suspend | unsuspend | ban | unban | report_resolve | note
  target_type     text        not null,   -- user | report | photo | message
  target_id       text        not null,
  target_profile_id uuid,                 -- the affected user (when applicable)
  notes           text,
  created_at      timestamptz not null default now(),

  constraint moderation_logs_action_check check (
    action in ('suspend', 'unsuspend', 'ban', 'unban', 'report_resolve', 'note', 'appeal_resolve')
  ),
  constraint moderation_logs_target_check check (
    target_type in ('user', 'report', 'photo', 'message')
  )
);

create index if not exists idx_moderation_logs_created
  on moderation_logs (created_at desc);

create index if not exists idx_moderation_logs_actor
  on moderation_logs (actor_profile_id);

alter table moderation_logs
  add constraint fk_moderation_logs_actor
  foreign key (actor_profile_id) references profiles (id) on delete cascade;

alter table moderation_logs enable row level security;

-- Admins can read the log; writes happen via service role only
create policy "moderation_logs: admin read"
  on moderation_logs for select
  using (is_admin());

-- ── 5. Account appeals ──────────────────────────────────────────────────────

create table if not exists account_appeals (
  id            uuid        primary key default extensions.uuid_generate_v4(),
  profile_id    uuid        not null,   -- FK below
  appeal_type   text        not null default 'suspension'
    check (appeal_type in ('suspension', 'ban')),
  message       text        not null,
  status        text        not null default 'pending'
    check (status in ('pending', 'in_review', 'upheld', 'rejected')),
  resolved_by   uuid,
  resolved_at   timestamptz,
  resolution_note text,
  created_at    timestamptz not null default now()
);

create index if not exists idx_account_appeals_status
  on account_appeals (status, created_at desc);

alter table account_appeals
  add constraint fk_account_appeals_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

alter table account_appeals enable row level security;

-- Users can submit and read their own appeals
create policy "account_appeals: owner read"
  on account_appeals for select
  to authenticated
  using (profile_id = auth.uid());

create policy "account_appeals: owner insert"
  on account_appeals for insert
  to authenticated
  with check (profile_id = auth.uid());

-- Admins can read and resolve appeals
create policy "account_appeals: admin read"
  on account_appeals for select
  using (is_admin());

create policy "account_appeals: admin update"
  on account_appeals for update
  using (is_admin())
  with check (is_admin());

-- ── 6. Reports: admin update policy already exists from 008. ─────────────────
-- Confirm it allows updating the new resolution fields (it does — it only
-- pins reporter/reported identity columns).

-- ── 7. Blocked/banned users excluded from discovery ─────────────────────────
-- (Discovery policy checks is_active; ban sets is_active = false via the admin
-- action. No extra policy needed.)

-- ── 8. FIRST ADMIN BOOTSTRAP (manual step) ────────────────────────────────────
-- After this migration, promote your first admin by running in the
-- SQL Editor (replace the UUID with your profile id):
--
-- insert into admin_roles (profile_id, role, granted_by)
-- values (
--   '<your-profile-id>',
--   'admin',
--   (select id from profiles where id <> '<your-profile-id>' limit 1)
-- );
