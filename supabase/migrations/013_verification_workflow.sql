-- ============================================================
-- Migration 013 — Face verification workflow
-- ============================================================

-- ── Step 1: Create the new enum ───────────────────────────────────────────────

do $$ begin
  create type verification_status_new as enum (
    'not_started',
    'pending',
    'passed',
    'failed',
    'manual_review',
    'expired',
    'revoked'
  );
exception when duplicate_object then null;
end $$;

-- ── Step 2: Drop the column default before altering its type ─────────────────

alter table face_verifications
  alter column status drop default;

-- ── Step 3: Migrate the column to the new enum ───────────────────────────────

alter table face_verifications
  alter column status type verification_status_new
  using (
    case status::text
      when 'pending'  then 'pending'::verification_status_new
      when 'passed'   then 'passed'::verification_status_new
      when 'failed'   then 'failed'::verification_status_new
      when 'expired'  then 'expired'::verification_status_new
      else 'pending'::verification_status_new
    end
  );

-- ── Step 4: Drop the old enum, rename the new one ────────────────────────────

drop type if exists verification_status;
alter type verification_status_new rename to verification_status;

-- ── Step 5: Restore the column default ───────────────────────────────────────

alter table face_verifications
  alter column status set default 'pending'::verification_status;

-- ── Step 6: Add workflow columns to face_verifications ───────────────────────

alter table face_verifications
  add column if not exists consent_at            timestamptz,
  add column if not exists consent_text          text,
  add column if not exists attempt_count         smallint     not null default 0,
  add column if not exists last_failure_reason   text,
  add column if not exists appeal_requested_at   timestamptz,
  add column if not exists appeal_notes          text,
  add column if not exists appeal_status         text not null default 'none'
    check (appeal_status in ('none', 'requested', 'in_review', 'upheld', 'rejected')),
  add column if not exists reviewed_by           uuid,
  add column if not exists reviewed_at           timestamptz,
  add column if not exists review_notes          text;

comment on column face_verifications.consent_at    is 'Explicit user consent timestamp for biometric check.';
comment on column face_verifications.appeal_status is 'User appeal path when verification fails.';

-- ── Step 7: Audit trail table ─────────────────────────────────────────────────

create table if not exists verification_events (
  id               uuid        primary key default extensions.uuid_generate_v4(),
  verification_id  uuid        not null,
  profile_id       uuid        not null,
  event_type       text        not null,
  actor            text        not null default 'system',
  detail           jsonb       not null default '{}',
  created_at       timestamptz not null default now(),

  constraint verification_events_type_check check (
    event_type in (
      'consent_granted', 'session_started', 'passed', 'failed',
      'manual_review', 'revoked', 'appeal_requested', 'appeal_resolved', 'expired'
    )
  )
);

-- ── Step 8: Webhook replay prevention ────────────────────────────────────────

create table if not exists processed_webhooks (
  id            text        primary key,
  provider      text        not null,
  processed_at  timestamptz not null default now()
);

comment on table processed_webhooks is 'Idempotency guard — rejects replayed provider webhooks.';

-- ── Step 9: Foreign keys ──────────────────────────────────────────────────────

alter table verification_events
  add constraint fk_verification_events_verification
  foreign key (verification_id) references face_verifications (id) on delete cascade;

alter table verification_events
  add constraint fk_verification_events_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

-- ── Step 10: Indexes ──────────────────────────────────────────────────────────

create index if not exists idx_verification_events_verification
  on verification_events (verification_id, created_at desc);

create index if not exists idx_verification_events_profile
  on verification_events (profile_id, created_at desc);

-- ── Step 11: RLS ──────────────────────────────────────────────────────────────

alter table verification_events  enable row level security;
alter table processed_webhooks   enable row level security;

create policy "verification_events: owner read"
  on verification_events for select
  to authenticated
  using (profile_id = auth.uid());

create policy "verification_events: admin read"
  on verification_events for select
  using (is_admin());

-- ── Step 12: Tighten likes — only verified users ─────────────────────────────

drop policy if exists "likes: owner insert" on likes;

create policy "likes: owner insert"
  on likes for insert
  to authenticated
  with check (
    liker_id = auth.uid()
    and exists (
      select 1 from profiles lp
      where lp.id = auth.uid()
        and lp.is_verified = true
        and lp.is_active = true
        and lp.is_suspended = false
    )
    and exists (
      select 1 from profiles p
      where p.id = liked_id
        and p.is_active = true
        and p.is_suspended = false
        and not is_blocked(p.id)
    )
  );

comment on policy "likes: owner insert" on likes
  is 'Only verified, active users can express interest.';
