-- ============================================================
-- Migration 007 — Foreign keys, indexes, constraints, triggers
-- ============================================================

-- ── Foreign keys ─────────────────────────────────────────────────────────────

-- profiles → auth.users (Supabase managed)
alter table profiles
  add constraint fk_profiles_auth_user
  foreign key (id) references auth.users (id) on delete cascade;

-- profiles → institutions
alter table profiles
  add constraint fk_profiles_institution
  foreign key (institution_id) references institutions (id) on delete restrict;

-- profiles → departments (nullable)
alter table profiles
  add constraint fk_profiles_department
  foreign key (department_id) references departments (id) on delete set null;

-- departments → institutions
alter table departments
  add constraint fk_departments_institution
  foreign key (institution_id) references institutions (id) on delete cascade;

-- user_settings → profiles
alter table user_settings
  add constraint fk_user_settings_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

-- user_interests → profiles / interests
alter table user_interests
  add constraint fk_user_interests_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

alter table user_interests
  add constraint fk_user_interests_interest
  foreign key (interest_id) references interests (id) on delete cascade;

-- profile_photos → profiles
alter table profile_photos
  add constraint fk_profile_photos_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

-- face_verifications → profiles
alter table face_verifications
  add constraint fk_face_verifications_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

-- likes → profiles
alter table likes
  add constraint fk_likes_liker
  foreign key (liker_id) references profiles (id) on delete cascade;

alter table likes
  add constraint fk_likes_liked
  foreign key (liked_id) references profiles (id) on delete cascade;

-- matches → profiles
alter table matches
  add constraint fk_matches_profile_a
  foreign key (profile_a_id) references profiles (id) on delete cascade;

alter table matches
  add constraint fk_matches_profile_b
  foreign key (profile_b_id) references profiles (id) on delete cascade;

alter table matches
  add constraint fk_matches_unmatched_by
  foreign key (unmatched_by) references profiles (id) on delete set null;

-- message_threads → matches
alter table message_threads
  add constraint fk_message_threads_match
  foreign key (match_id) references matches (id) on delete cascade;

-- messages → threads / profiles
alter table messages
  add constraint fk_messages_thread
  foreign key (thread_id) references message_threads (id) on delete cascade;

alter table messages
  add constraint fk_messages_sender
  foreign key (sender_id) references profiles (id) on delete cascade;

-- blocks → profiles
alter table blocks
  add constraint fk_blocks_blocker
  foreign key (blocker_id) references profiles (id) on delete cascade;

alter table blocks
  add constraint fk_blocks_blocked
  foreign key (blocked_id) references profiles (id) on delete cascade;

-- reports → profiles
alter table reports
  add constraint fk_reports_reporter
  foreign key (reporter_id) references profiles (id) on delete cascade;

alter table reports
  add constraint fk_reports_reported
  foreign key (reported_id) references profiles (id) on delete cascade;

alter table reports
  add constraint fk_reports_reviewed_by
  foreign key (reviewed_by) references profiles (id) on delete set null;

-- notifications → profiles
alter table notifications
  add constraint fk_notifications_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

-- admin_roles → profiles
alter table admin_roles
  add constraint fk_admin_roles_profile
  foreign key (profile_id) references profiles (id) on delete cascade;

alter table admin_roles
  add constraint fk_admin_roles_granted_by
  foreign key (granted_by) references profiles (id) on delete restrict;


-- ── Indexes ──────────────────────────────────────────────────────────────────

-- Institution lookup
create index if not exists idx_institutions_slug         on institutions (slug);
create index if not exists idx_institutions_is_active    on institutions (is_active);

-- Department lookup by institution
create index if not exists idx_departments_institution   on departments (institution_id);

-- Profiles — discovery queries
create index if not exists idx_profiles_institution      on profiles (institution_id);
create index if not exists idx_profiles_is_active        on profiles (is_active) where is_active = true;
create index if not exists idx_profiles_is_verified      on profiles (is_verified) where is_verified = true;
create index if not exists idx_profiles_last_active      on profiles (last_active_at desc nulls last);
create index if not exists idx_profiles_gender           on profiles (gender);
create index if not exists idx_profiles_connection_type  on profiles (connection_type);

-- Profile photos — primary photo lookup
create index if not exists idx_profile_photos_profile    on profile_photos (profile_id);
create index if not exists idx_profile_photos_primary    on profile_photos (profile_id) where is_primary = true;

-- Face verifications
create index if not exists idx_face_verifications_status on face_verifications (status);

-- Likes — mutual like detection
create index if not exists idx_likes_liker               on likes (liker_id);
create index if not exists idx_likes_liked               on likes (liked_id);

-- Matches — participant lookups
create index if not exists idx_matches_profile_a         on matches (profile_a_id) where is_active = true;
create index if not exists idx_matches_profile_b         on matches (profile_b_id) where is_active = true;

-- Messages — thread pagination
create index if not exists idx_messages_thread_sent      on messages (thread_id, sent_at desc);
create index if not exists idx_messages_unread           on messages (thread_id, is_read) where is_read = false;

-- Notifications — unread inbox
create index if not exists idx_notifications_profile     on notifications (profile_id, created_at desc);
create index if not exists idx_notifications_unread      on notifications (profile_id) where is_read = false;

-- Blocks — fast bidirectional lookup
create index if not exists idx_blocks_blocker            on blocks (blocker_id);
create index if not exists idx_blocks_blocked            on blocks (blocked_id);

-- Reports — moderation queue
create index if not exists idx_reports_status            on reports (status, created_at desc);


-- ── updated_at auto-maintenance function ─────────────────────────────────────

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply to every table that has an updated_at column
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'institutions',
    'profiles',
    'user_settings',
    'face_verifications'
  ]
  loop
    execute format(
      'create trigger trg_%s_updated_at
       before update on %I
       for each row execute function set_updated_at()',
      tbl, tbl
    );
  end loop;
exception
  when duplicate_object then null; -- idempotent
end;
$$;


-- ── Mutual like → match trigger ───────────────────────────────────────────────
-- When user A likes user B, check if B already liked A.
-- If so: create a match and open a message thread atomically.

create or replace function create_match_on_mutual_like()
returns trigger
language plpgsql
security definer   -- runs as table owner, not caller — required to bypass RLS on matches
as $$
declare
  v_a uuid;
  v_b uuid;
  v_match_id uuid;
begin
  -- Check whether the reverse like exists
  if not exists (
    select 1 from likes
    where liker_id = new.liked_id
      and liked_id = new.liker_id
  ) then
    return new;  -- no mutual like yet — nothing to do
  end if;

  -- Canonical ordering: smaller UUID is always profile_a
  if new.liker_id < new.liked_id then
    v_a := new.liker_id;
    v_b := new.liked_id;
  else
    v_a := new.liked_id;
    v_b := new.liker_id;
  end if;

  -- Avoid duplicate match if one somehow already exists
  if exists (
    select 1 from matches
    where profile_a_id = v_a and profile_b_id = v_b
  ) then
    return new;
  end if;

  -- Create match
  insert into matches (profile_a_id, profile_b_id)
  values (v_a, v_b)
  returning id into v_match_id;

  -- Create message thread
  insert into message_threads (match_id)
  values (v_match_id);

  -- Notify both participants
  insert into notifications (profile_id, type, payload)
  values
    (v_a, 'match', jsonb_build_object('matchId', v_match_id, 'withProfileId', v_b)),
    (v_b, 'match', jsonb_build_object('matchId', v_match_id, 'withProfileId', v_a));

  return new;
end;
$$;

create trigger trg_likes_mutual_match
  after insert on likes
  for each row execute function create_match_on_mutual_like();


-- ── update last_message_at on thread ─────────────────────────────────────────

create or replace function update_thread_last_message()
returns trigger
language plpgsql
as $$
begin
  update message_threads
  set last_message_at = new.sent_at
  where id = new.thread_id;
  return new;
end;
$$;

create trigger trg_messages_update_thread
  after insert on messages
  for each row execute function update_thread_last_message();


-- ── Auto-create user_settings on profile insert ───────────────────────────────

create or replace function create_user_settings_on_profile()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into user_settings (profile_id)
  values (new.id)
  on conflict do nothing;
  return new;
end;
$$;

create trigger trg_profiles_create_settings
  after insert on profiles
  for each row execute function create_user_settings_on_profile();
