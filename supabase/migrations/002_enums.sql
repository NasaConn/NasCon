-- ============================================================
-- Migration 002 — Custom ENUM types
-- ============================================================
-- All domain-specific enumerations in one place so they can be
-- referenced by any subsequent migration.
-- Idempotent: yes (DO $$ ... IF NOT EXISTS pattern)

do $$ begin

  -- Gender identity options presented to users
  if not exists (select 1 from pg_type where typname = 'gender_type') then
    create type gender_type as enum (
      'male',
      'female',
      'prefer_not_to_say'
    );
  end if;

  -- Discovery/matching preference
  if not exists (select 1 from pg_type where typname = 'gender_preference_type') then
    create type gender_preference_type as enum (
      'male',
      'female',
      'everyone'
    );
  end if;

  -- Intent a user sets for their profile
  if not exists (select 1 from pg_type where typname = 'connection_type') then
    create type connection_type as enum (
      'romantic',
      'friendship',
      'study',
      'open'
    );
  end if;

  -- Profile visibility to other users
  if not exists (select 1 from pg_type where typname = 'visibility_type') then
    create type visibility_type as enum (
      'everyone',
      'matches_only',
      'hidden'
    );
  end if;

  -- Face liveness verification lifecycle
  if not exists (select 1 from pg_type where typname = 'verification_status') then
    create type verification_status as enum (
      'pending',
      'passed',
      'failed',
      'expired'
    );
  end if;

  -- Platform-level report disposition
  if not exists (select 1 from pg_type where typname = 'report_status') then
    create type report_status as enum (
      'open',
      'reviewed',
      'resolved'
    );
  end if;

  -- Reasons a user can file a report
  if not exists (select 1 from pg_type where typname = 'report_reason') then
    create type report_reason as enum (
      'inappropriate',
      'harassment',
      'fake',
      'spam',
      'other'
    );
  end if;

  -- Notification event types
  if not exists (select 1 from pg_type where typname = 'notification_type') then
    create type notification_type as enum (
      'match',
      'message',
      'like',
      'system'
    );
  end if;

  -- Platform staff roles
  if not exists (select 1 from pg_type where typname = 'admin_role') then
    create type admin_role as enum (
      'admin',
      'moderator'
    );
  end if;

end $$;
