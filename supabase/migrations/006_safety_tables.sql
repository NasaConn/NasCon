-- ============================================================
-- Migration 006 — Safety, notifications, admin roles
-- blocks, reports, notifications, admin_roles
-- ============================================================

-- ── blocks ───────────────────────────────────────────────────────────────────
-- Records that profile A has blocked profile B.
-- Blocking is directional. Blocked users are hidden in all discovery and
-- messaging queries via RLS policies.

create table if not exists blocks (
  blocker_id  uuid        not null,  -- FK → profiles.id
  blocked_id  uuid        not null,  -- FK → profiles.id
  created_at  timestamptz not null default now(),

  primary key (blocker_id, blocked_id),
  constraint blocks_no_self_block check (blocker_id <> blocked_id)
);

comment on table blocks is 'Directional block relationships. Applied in discovery and messaging RLS.';


-- ── reports ──────────────────────────────────────────────────────────────────
-- Safety reports filed by members against other members.
-- Reviewed by the moderation team.

create table if not exists reports (
  id           uuid          primary key default extensions.uuid_generate_v4(),
  reporter_id  uuid          not null,                       -- FK → profiles.id
  reported_id  uuid          not null,                       -- FK → profiles.id
  reason       report_reason not null,
  description  text,
  status       report_status not null default 'open',
  created_at   timestamptz   not null default now(),
  reviewed_by  uuid,                                         -- FK → profiles.id (admin)
  reviewed_at  timestamptz,

  constraint reports_no_self_report check (reporter_id <> reported_id),
  constraint reports_description_max check (
    description is null or length(description) <= 1000
  )
);

comment on table  reports             is 'Safety reports filed by members.';
comment on column reports.reviewed_by is 'Set by the admin/moderator who reviewed the report.';


-- ── notifications ─────────────────────────────────────────────────────────────
-- In-app notifications delivered via Supabase Realtime.
-- Written server-side (service role). Users only read their own.

create table if not exists notifications (
  id          uuid              primary key default extensions.uuid_generate_v4(),
  profile_id  uuid              not null,            -- FK → profiles.id; recipient
  type        notification_type not null,
  payload     jsonb             not null default '{}',
  is_read     boolean           not null default false,
  created_at  timestamptz       not null default now()
);

comment on table  notifications            is 'In-app notifications. Delivered via Supabase Realtime.';
comment on column notifications.payload    is 'Type-safe JSON payload (e.g. { matchId, name }). Schema varies by type.';
comment on column notifications.profile_id is 'Recipient profile. Users read only their own rows.';


-- ── admin_roles ───────────────────────────────────────────────────────────────
-- Tracks which users have elevated platform roles.
-- A user cannot insert or modify their own row (enforced by RLS + check).
-- Only an existing admin can grant roles to others.

create table if not exists admin_roles (
  profile_id   uuid        primary key,  -- FK → profiles.id
  role         admin_role  not null,
  granted_by   uuid        not null,     -- FK → profiles.id; must be an existing admin
  granted_at   timestamptz not null default now(),

  -- Prevent self-granting
  constraint admin_roles_no_self_grant check (profile_id <> granted_by)
);

comment on table  admin_roles             is 'Elevated platform roles for staff.';
comment on column admin_roles.granted_by  is 'Must be an existing admin. Self-grant blocked by constraint + RLS.';
