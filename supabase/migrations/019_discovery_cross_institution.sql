-- ============================================================
-- Migration 019 — Allow cross-institution discovery
-- ============================================================
-- The same-institution requirement moved from RLS to the
-- application layer (the Discover "scope" filter already
-- restricts to own campus by default). RLS now allows any
-- active, unblocked, visible profile from any participating
-- institution, so the "All Nasarawa" scope actually works.

-- Safety: helper functions must exist (created in 011/018).
-- If missing, create them defensively.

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

create or replace function get_my_institution_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select institution_id from profiles where id = auth.uid() limit 1;
$$;

-- ── Rebuild the discovery policy WITHOUT the institution constraint ─────────

drop policy if exists "profiles: discovery read" on profiles;

create policy "profiles: discovery read"
  on profiles for select
  to authenticated
  using (
    id <> auth.uid()
    and is_active = true
    and is_suspended = false
    and not is_blocked(id)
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
  is 'Active, unblocked, visible profiles from any institution. Own-campus vs Nasarawa-wide is enforced by the application query, not RLS.';
