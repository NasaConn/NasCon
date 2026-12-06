-- ============================================================
-- Migration 020 — Remove institution constraint from
-- profile_photos and user_interests RLS
-- ============================================================
-- Same bug as migration 019 fixed for profiles: these policies
-- required the target profile to be in the viewer's institution,
-- which blocks cross-institution ("All Nasarawa") discovery and
-- broke photo display for accounts at different institutions.

-- ── profile_photos ───────────────────────────────────────────────────────────

drop policy if exists "profile_photos: read discoverable" on profile_photos;

create policy "profile_photos: read discoverable"
  on profile_photos for select
  to authenticated
  using (
    profile_id = auth.uid()
    or exists (
      select 1 from profiles p
      where p.id = profile_photos.profile_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

comment on policy "profile_photos: read discoverable" on profile_photos
  is 'Photos of any active, unblocked profile. Institution scope is enforced by the application.';

-- ── user_interests ──────────────────────────────────────────────────────────

drop policy if exists "user_interests: read discoverable" on user_interests;

create policy "user_interests: read discoverable"
  on user_interests for select
  to authenticated
  using (
    profile_id = auth.uid()
    or exists (
      select 1 from profiles p
      where p.id = user_interests.profile_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

comment on policy "user_interests: read discoverable" on user_interests
  is 'Interests of any active, unblocked profile. Institution scope is enforced by the application.';

-- ── departments: also drop the institution constraint ─────────────────────────
-- Same pattern — the onboarding/step-2 department list broke for
-- cross-institution profile views.

drop policy if exists "departments: auth read own institution" on departments;

create policy "departments: auth read active"
  on departments for select
  to authenticated
  using (is_active = true);
