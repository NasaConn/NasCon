-- ============================================================
-- Migration 003 — Core tables
-- institutions, departments, profiles, user_settings
-- ============================================================

-- ── institutions ─────────────────────────────────────────────────────────────
-- Represents a participating tertiary institution.
-- Managed by admins only. Used to scope all user data.

create table if not exists institutions (
  id           uuid        primary key default extensions.uuid_generate_v4(),
  name         text        not null,
  short_name   text,                           -- e.g. "IMAP"
  slug         text        not null unique,    -- e.g. "imap" — URL-safe identifier
  city         text        not null,
  state        text        not null default 'Nasarawa',
  logo_url     text,                           -- Supabase Storage public URL
  website_url  text,
  is_active    boolean     not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table  institutions                is 'Participating tertiary institutions in Nasarawa State.';
comment on column institutions.slug           is 'URL-safe unique identifier used in routing.';
comment on column institutions.is_active      is 'Only active institutions appear in sign-up flow.';


-- ── departments ───────────────────────────────────────────────────────────────
-- Academic departments/faculties within an institution.
-- Populated per-institution by admins. Users pick their department on onboarding.

create table if not exists departments (
  id             uuid primary key default extensions.uuid_generate_v4(),
  institution_id uuid not null,               -- FK added in migration 007
  name           text not null,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  constraint departments_institution_name_unique unique (institution_id, name)
);

comment on table departments is 'Academic departments within an institution.';


-- ── profiles ─────────────────────────────────────────────────────────────────
-- One profile per auth.users row. Created during onboarding.
-- id mirrors auth.users.id — no surrogate key needed.

create table if not exists profiles (
  id                 uuid        primary key,  -- FK → auth.users.id (added migration 007)
  institution_id     uuid        not null,     -- FK → institutions.id
  display_name       text        not null,
  bio                text,
  date_of_birth      date        not null,
  gender             gender_type not null,
  gender_preference  gender_preference_type not null default 'everyone',
  connection_type    connection_type        not null default 'open',
  department_id      uuid,                    -- FK → departments.id (nullable — user may not select)
  level              smallint,                -- academic level: 100, 200 … 600
  is_verified        boolean     not null default false,  -- true after face liveness passes
  is_active          boolean     not null default true,
  is_suspended       boolean     not null default false,
  last_active_at     timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  -- Derived constraint: users must be 18+. Checked on insert/update.
  constraint profiles_minimum_age check (
    date_of_birth <= current_date - interval '18 years'
  ),
  constraint profiles_level_valid check (
    level is null or level in (100, 200, 300, 400, 500, 600)
  )
);

comment on table  profiles                    is 'One row per registered user. Created during onboarding.';
comment on column profiles.id                 is 'Mirrors auth.users.id — not a surrogate key.';
comment on column profiles.date_of_birth      is 'Used for age calculation. Never exposed to other users directly.';
comment on column profiles.is_verified        is 'Set to true only by the webhook handler after SmileID passes.';
comment on column profiles.is_suspended       is 'Admin-only write. Suspended users cannot log in or be discovered.';


-- ── user_settings ─────────────────────────────────────────────────────────────
-- One row per profile. Created alongside the profile during onboarding.

create table if not exists user_settings (
  profile_id           uuid            primary key,  -- FK → profiles.id
  show_in_discover     boolean         not null default true,
  profile_visibility   visibility_type not null default 'everyone',
  push_notifications   boolean         not null default true,
  email_notifications  boolean         not null default true,
  updated_at           timestamptz     not null default now()
);

comment on table  user_settings                      is 'Per-user privacy and notification preferences.';
comment on column user_settings.show_in_discover     is 'If false, profile is hidden from discovery feed entirely.';
comment on column user_settings.profile_visibility   is 'Controls who can view the full profile.';
