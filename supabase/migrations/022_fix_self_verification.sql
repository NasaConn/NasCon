-- ============================================================
-- Migration 022 — Critical security fixes
-- ============================================================
-- CRITICAL: any authenticated user could PATCH their own
-- profile with is_verified=true (the 011 owner-update policy
-- lost the immutability guards). Fix: a BEFORE UPDATE trigger
-- blocks flag changes from user sessions; the service role
-- (no auth.uid()) can still manage them.
--
-- HIGH: update_thread_last_message ran as the calling user
-- and was silently blocked by RLS — last_message_at never
-- updated. Fix: SECURITY DEFINER.
-- ============================================================

-- ── 1. Protect moderation/verification flags from user sessions ─────────────

create or replace function protect_profile_flags()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- auth.uid() is null for service-role requests (admin actions,
  -- webhook handler). Only block user-initiated flag changes.
  if auth.uid() is not null then
    if new.is_verified     is distinct from old.is_verified
    or new.is_suspended    is distinct from old.is_suspended
    or new.is_banned       is distinct from old.is_banned
    or new.is_active       is distinct from old.is_active
    or new.institution_id  is distinct from old.institution_id then
      raise exception 'profile_flags_protected'
        using hint = 'These fields can only be changed by platform administrators.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_protect_flags
  before update on profiles
  for each row execute function protect_profile_flags();

-- ── 2. Make the thread-timestamp trigger bypass RLS ──────────────────────────

create or replace function update_thread_last_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update message_threads
  set last_message_at = new.sent_at
  where id = new.thread_id;
  return new;
end;
$$;

-- ── 3. Cap daily report submissions per user (anti-spam) ────────────────────

create or replace function enforce_report_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  select count(*) into v_count
  from reports
  where reporter_id = new.reporter_id
    and created_at >= now() - interval '1 day';

  if v_count >= 10 then
    raise exception 'report_rate_limit_exceeded'
      using hint = 'You have already submitted 10 reports today.';
  end if;

  return new;
end;
$$;

create trigger trg_reports_rate_limit
  before insert on reports
  for each row execute function enforce_report_rate_limit();

-- ── 4. Clean up any self-verified profiles from before this fix ─────────────

update profiles
set is_verified = false
where is_verified = true
  and not exists (
    select 1 from face_verifications fvr
    where fvr.profile_id = profiles.id
      and fvr.status = 'passed'
  );
