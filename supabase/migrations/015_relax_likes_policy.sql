-- ============================================================
-- Migration 015 — Relax likes policy (verification optional)
-- ============================================================
-- Removes the is_verified requirement from the likes INSERT policy.
-- Users can now like regardless of verification status.
--
-- To re-enable the verification gate later, run:
--   drop policy "likes: owner insert" on likes;
--   create policy "likes: owner insert" on likes for insert
--     to authenticated with check (
--       liker_id = auth.uid()
--       and exists (select 1 from profiles lp
--         where lp.id = auth.uid()
--           and lp.is_verified = true
--           and lp.is_active = true
--           and lp.is_suspended = false)
--       and exists (select 1 from profiles p
--         where p.id = liked_id
--           and p.is_active = true
--           and p.is_suspended = false
--           and not is_blocked(p.id))
--     );

drop policy if exists "likes: owner insert" on likes;

create policy "likes: owner insert"
  on likes for insert
  to authenticated
  with check (
    liker_id = auth.uid()
    -- Active, non-suspended user can like
    and exists (
      select 1 from profiles lp
      where lp.id = auth.uid()
        and lp.is_active = true
        and lp.is_suspended = false
    )
    -- Target must be active, not suspended, not blocked
    and exists (
      select 1 from profiles p
      where p.id = liked_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );
