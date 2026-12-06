-- ============================================================
-- Migration 004 — Social tables
-- interests, user_interests, profile_photos, face_verifications
-- ============================================================

-- ── interests ────────────────────────────────────────────────────────────────
-- Platform-defined interest tags. Managed by admins.
-- Users pick from this list; they cannot create free-text interests.

create table if not exists interests (
  id         uuid    primary key default extensions.uuid_generate_v4(),
  name       text    not null unique,
  category   text    not null,   -- e.g. 'sports', 'arts', 'tech', 'faith', 'music'
  is_active  boolean not null default true
);

comment on table interests is 'Platform-curated interest tags available for users to select.';


-- ── user_interests ────────────────────────────────────────────────────────────
-- Many-to-many join: profiles ↔ interests.
-- No surrogate key — composite PK prevents duplicates at the DB level.

create table if not exists user_interests (
  profile_id  uuid not null,  -- FK → profiles.id
  interest_id uuid not null,  -- FK → interests.id
  primary key (profile_id, interest_id)
);

comment on table user_interests is 'Which interests a profile has selected.';


-- ── profile_photos ───────────────────────────────────────────────────────────
-- Uploaded photos for a profile. Stored in Supabase Storage (private bucket).
-- Signed URLs are generated server-side on demand — never stored.

create table if not exists profile_photos (
  id            uuid      primary key default extensions.uuid_generate_v4(),
  profile_id    uuid      not null,  -- FK → profiles.id
  storage_path  text      not null,  -- e.g. "profile-photos/<profile_id>/<uuid>.webp"
  is_primary    boolean   not null default false,
  display_order smallint  not null default 0,
  created_at    timestamptz not null default now(),

  -- Each profile may have at most 6 photos enforced at the application layer;
  -- the unique constraint ensures no duplicate storage paths.
  constraint profile_photos_storage_path_unique unique (storage_path)
);

comment on table  profile_photos              is 'Uploaded profile photos. Stored in private Supabase Storage bucket.';
comment on column profile_photos.storage_path is 'Path within the profile-photos bucket. Never a full public URL.';
comment on column profile_photos.is_primary   is 'The primary photo is the one shown in discovery cards.';


-- ── face_verifications ────────────────────────────────────────────────────────
-- Records the outcome of a SmileID liveness check.
-- One row per profile (unique). No biometric data is stored here.

create table if not exists face_verifications (
  id           uuid                primary key default extensions.uuid_generate_v4(),
  profile_id   uuid                not null unique,  -- FK → profiles.id; one record per user
  provider     text                not null default 'smile_identity',
  job_id       text                not null,         -- SmileID reference — no biometric data
  status       verification_status not null default 'pending',
  verified_at  timestamptz,
  expires_at   timestamptz,
  created_at   timestamptz         not null default now(),
  updated_at   timestamptz         not null default now(),

  constraint face_verifications_provider_check check (
    provider in ('smile_identity')
  )
);

comment on table  face_verifications           is 'Face liveness check results. No biometrics stored.';
comment on column face_verifications.job_id    is 'Provider reference ID only. No facial data is stored on our servers.';
comment on column face_verifications.status    is 'pending → passed/failed by webhook. expired after expiry date.';
comment on column face_verifications.expires_at is 'Verification expires after 1 year; prompts re-verification in app.';
