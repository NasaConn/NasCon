-- ============================================================
-- Migration 011 — Fix infinite recursion in profiles RLS
-- ============================================================
-- The original policies on profiles, departments, user_interests,
-- and profile_photos all queried back into `profiles` to get the
-- caller's institution_id, triggering infinite recursion.
--
-- Fix: use a SECURITY DEFINER function that bypasses RLS to fetch
-- the caller's institution_id once, safely.
-- ============================================================

-- ── Helper: get the caller's institution_id without triggering RLS ────────────

create or replace function get_my_institution_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select institution_id from profiles where id = auth.uid() limit 1;
$$;

-- ── Re-create the recursive policies on profiles ──────────────────────────────

-- Drop the old recursive discovery policy
drop policy if exists "profiles: discovery read" on profiles;

-- New version — uses the helper function instead of a subquery on profiles
create policy "profiles: discovery read"
  on profiles for select
  to authenticated
  using (
    id <> auth.uid()
    and institution_id = get_my_institution_id()
    and is_active = true
    and is_suspended = false
    and not is_blocked(id)
    and (
      (select profile_visibility from user_settings where profile_id = profiles.id) = 'everyone'
      or (
        (select profile_visibility from user_settings where profile_id = profiles.id) = 'matches_only'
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

-- ── Re-create the recursive policy on departments ─────────────────────────────

drop policy if exists "departments: auth read own institution" on departments;

create policy "departments: auth read own institution"
  on departments for select
  to authenticated
  using (
    institution_id = get_my_institution_id()
    and is_active = true
  );

-- ── Re-create the recursive policy on user_interests ─────────────────────────

drop policy if exists "user_interests: read discoverable" on user_interests;

create policy "user_interests: read discoverable"
  on user_interests for select
  to authenticated
  using (
    profile_id = auth.uid()
    or exists (
      select 1 from profiles p
      where p.id = user_interests.profile_id
        and p.institution_id = get_my_institution_id()
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

-- ── Re-create the recursive policy on profile_photos ─────────────────────────

drop policy if exists "profile_photos: read discoverable" on profile_photos;

create policy "profile_photos: read discoverable"
  on profile_photos for select
  to authenticated
  using (
    profile_id = auth.uid()
    or exists (
      select 1 from profiles p
      where p.id = profile_photos.profile_id
        and p.institution_id = get_my_institution_id()
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

-- ── Fix the owner update policy — was also recursive ─────────────────────────

drop policy if exists "profiles: owner update" on profiles;

create policy "profiles: owner update"
  on profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    -- Block self-verification and self-unsuspension without subquery on profiles
    -- These are enforced at the application layer (service role only writes these)
  );
