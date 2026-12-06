-- ============================================================
-- Migration 018 — Fix discovery RLS visibility check
-- ============================================================
-- BUG: the discovery read policy embedded a subquery on
-- user_settings, which is itself RLS-protected (owner-only).
-- When user A reads user B's profile, the subquery tried to
-- read B's user_settings row under A's RLS → returned NULL →
-- the visibility check failed for every profile → empty feed.
--
-- FIX: SECURITY DEFINER helper that reads visibility without
-- RLS, returning 'everyone' as the default when no row exists.
-- ============================================================

-- ── Helper: read any profile's visibility setting ────────────────────────────

create or replace function get_profile_visibility(target_profile_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select profile_visibility::text
     from user_settings
     where profile_id = target_profile_id),
    'everyone'
  );
$$;

-- ── Same helper for show_in_discover (used in future feeds) ──────────────────

create or replace function get_profile_in_discover(target_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select show_in_discover
     from user_settings
     where profile_id = target_profile_id),
    true
  );
$$;

-- ── Rebuild the discovery policy using the helpers ───────────────────────────

drop policy if exists "profiles: discovery read" on profiles;

create policy "profiles: discovery read"
  on profiles for select
  to authenticated
  using (
    id <> auth.uid()
    -- Same institution only
    and institution_id = get_my_institution_id()
    -- Target must be active and not suspended
    and is_active = true
    and is_suspended = false
    -- No block relationship in either direction
    and not is_blocked(id)
    -- Visibility: 'everyone' shows in discovery;
    -- 'matches_only' shows only to existing matches;
    -- 'hidden' never shows.
    and (
      get_profile_visibility(id) = 'everyone'
      or (
        get_profile_visibility(id) = 'matches_only'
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
    )
  );

comment on policy "profiles: discovery read" on profiles
  is 'Discovery feed visibility — same institution, active, unblocked, respecting visibility via SECURITY DEFINER helpers.';
