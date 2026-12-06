-- ============================================================
-- Migration 009 — Supabase Storage buckets and access policies
-- ============================================================
-- Storage.objects RLS works differently from table RLS:
-- policies use storage.foldername(name) and storage.filename(name)
-- helper functions to inspect the path.
--
-- Bucket layout:
--   profile-photos/<profile_id>/<uuid>.webp   (private)
--   institution-logos/<institution_id>/<uuid>.webp (public)

-- ── Buckets ──────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'profile-photos',
    'profile-photos',
    false,            -- PRIVATE — access via signed URLs only
    5242880,          -- 5 MB per file
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'institution-logos',
    'institution-logos',
    true,             -- PUBLIC — read by anyone for the sign-up institution picker
    1048576,          -- 1 MB per file
    array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  )
on conflict (id) do nothing;


-- ── profile-photos policies ───────────────────────────────────────────────────
-- Path convention: profile-photos/<profile_id>/<filename>
-- The first path segment after the bucket name is the profile_id.

-- Users can upload photos to their own folder only
create policy "profile-photos: owner upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can update (replace) their own photos
create policy "profile-photos: owner update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own photos
create policy "profile-photos: owner delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can read photos of discoverable profiles
-- (signed URLs are generated server-side — this policy gates raw access)
create policy "profile-photos: read discoverable"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and exists (
      select 1 from profiles p
      where p.id = ((storage.foldername(name))[1])::uuid
        and p.is_active = true
        and p.is_suspended = false
    )
  );

-- Owners can always read their own photos (even if profile is inactive)
create policy "profile-photos: owner read"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admins can read all profile photos
create policy "profile-photos: admin read"
  on storage.objects for select
  using (
    bucket_id = 'profile-photos'
    and is_admin()
  );


-- ── institution-logos policies ────────────────────────────────────────────────
-- Public bucket — anyone (including unauthenticated) can read.
-- Only service-role / admins can upload.

create policy "institution-logos: public read"
  on storage.objects for select
  using (bucket_id = 'institution-logos');

create policy "institution-logos: admin upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'institution-logos'
    and is_admin_role('admin')
  );

create policy "institution-logos: admin update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'institution-logos'
    and is_admin_role('admin')
  );

create policy "institution-logos: admin delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'institution-logos'
    and is_admin_role('admin')
  );
