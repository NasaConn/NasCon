-- ============================================================
-- Migration 005 — Matching tables
-- likes, matches, message_threads, messages
-- ============================================================

-- ── likes ────────────────────────────────────────────────────────────────────
-- Records that profile A expressed interest in profile B.
-- A mutual like (A→B and B→A) triggers match creation via a DB trigger.
-- Never updated — append-only.

create table if not exists likes (
  id          uuid        primary key default extensions.uuid_generate_v4(),
  liker_id    uuid        not null,  -- FK → profiles.id
  liked_id    uuid        not null,  -- FK → profiles.id
  created_at  timestamptz not null default now(),

  -- Prevent duplicate likes
  constraint likes_pair_unique unique (liker_id, liked_id),

  -- Users cannot like themselves
  constraint likes_no_self_like check (liker_id <> liked_id)
);

comment on table likes is 'Directional interest expression. A mutual pair creates a match.';


-- ── matches ───────────────────────────────────────────────────────────────────
-- Created automatically by the mutual_like_trigger (migration 007).
-- Never created via direct INSERT from the client.
-- profile_a_id < profile_b_id enforced to prevent duplicate pairs.

create table if not exists matches (
  id            uuid        primary key default extensions.uuid_generate_v4(),
  profile_a_id  uuid        not null,  -- FK → profiles.id; always the lower UUID
  profile_b_id  uuid        not null,  -- FK → profiles.id; always the higher UUID
  matched_at    timestamptz not null default now(),
  is_active     boolean     not null default true,
  unmatched_by  uuid,                  -- FK → profiles.id; set when one side unmatches

  constraint matches_pair_unique  unique (profile_a_id, profile_b_id),
  constraint matches_no_self_match check (profile_a_id <> profile_b_id),
  -- Canonical ordering prevents (A,B) and (B,A) duplicates
  constraint matches_canonical_order check (profile_a_id < profile_b_id)
);

comment on table  matches               is 'Active mutual matches. Created only by the mutual_like trigger.';
comment on column matches.profile_a_id  is 'Always the lexicographically lower UUID of the two participants.';
comment on column matches.is_active     is 'Set false when either participant unmatches.';


-- ── message_threads ───────────────────────────────────────────────────────────
-- One thread per match. Created automatically when a match is created.
-- Messaging is impossible without an active match.

create table if not exists message_threads (
  id              uuid        primary key default extensions.uuid_generate_v4(),
  match_id        uuid        not null unique,  -- FK → matches.id; one thread per match
  created_at      timestamptz not null default now(),
  last_message_at timestamptz
);

comment on table message_threads is 'One private thread per match. Created by the match trigger.';


-- ── messages ─────────────────────────────────────────────────────────────────
-- Individual messages within a thread.
-- Content is plain text. Sanitised in the application layer before insert.

create table if not exists messages (
  id         uuid        primary key default extensions.uuid_generate_v4(),
  thread_id  uuid        not null,  -- FK → message_threads.id
  sender_id  uuid        not null,  -- FK → profiles.id
  content    text        not null,
  is_read    boolean     not null default false,
  sent_at    timestamptz not null default now(),

  constraint messages_content_not_empty check (length(trim(content)) > 0),
  constraint messages_content_max_length check (length(content) <= 2000)
);

comment on table  messages         is 'Individual messages within a matched thread.';
comment on column messages.content is 'Plain text, max 2000 chars. Sanitised before insert.';
