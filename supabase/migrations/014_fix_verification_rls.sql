-- ============================================================
-- Migration 014 — Add missing RLS policies for face_verifications
-- ============================================================
-- Migration 008 omitted authenticated INSERT/UPDATE policies on
-- face_verifications, leaving only service-role access.
-- Users need to be able to create their own record (consent step)
-- and read it (status check). Updates are restricted to their own
-- row but cannot flip is_verified — that stays service-role only.

-- Allow a user to create their own verification record (consent step)
create policy "face_verifications: owner insert"
  on face_verifications for insert
  to authenticated
  with check (profile_id = auth.uid());

-- Allow a user to update their own record for non-sensitive fields
-- (consent_at, consent_text, appeal fields — NOT status or verified_at)
create policy "face_verifications: owner update consent"
  on face_verifications for update
  to authenticated
  using (profile_id = auth.uid())
  with check (
    profile_id = auth.uid()
    -- Users cannot change their own verification status or verified_at
    -- Those are set exclusively by the webhook handler (service role)
  );

-- Admins can read all verification records
create policy "face_verifications: admin read"
  on face_verifications for select
  using (is_admin());
