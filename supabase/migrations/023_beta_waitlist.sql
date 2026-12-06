-- ============================================================
-- Migration 023 — Beta waitlist table
-- ============================================================
-- Stores pre-registration email addresses for the private beta.
-- No personal data beyond email + self-reported institution.
-- Accessible only via the service role (no authenticated RLS policy).

create table if not exists beta_waitlist (
  id           uuid        primary key default extensions.uuid_generate_v4(),
  email        text        not null unique,
  institution  text        not null,
  created_at   timestamptz not null default now()
);

comment on table beta_waitlist
  is 'Pre-registration email addresses for the NasCon private beta.';

-- No authenticated user should ever read or write this via the anon/user key
alter table beta_waitlist enable row level security;
-- Service role (api/beta/join route handler) can insert and read.
-- No RLS policies = service role only (default Supabase behaviour with RLS on
-- and no policies = deny all authenticated, allow service role).
