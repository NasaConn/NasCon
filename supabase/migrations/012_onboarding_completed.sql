-- ============================================================
-- Migration 012 — Onboarding completion flag
-- ============================================================
-- Tracks whether a user has completed the full 6-step onboarding
-- wizard. Users without this flag are redirected back into
-- onboarding when they try to access app routes.

alter table profiles
  add column if not exists onboarding_completed boolean not null default false;

-- Backfill: any existing profiles that already completed the old
-- 3-step flow are considered onboarded.
update profiles
  set onboarding_completed = true
  where display_name is not null
    and institution_id is not null
    and gender is not null;
