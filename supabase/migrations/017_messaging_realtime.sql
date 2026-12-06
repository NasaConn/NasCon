-- ============================================================
-- Migration 017 — Messaging: rate limiting + Realtime
-- ============================================================

-- ── Message rate limit ────────────────────────────────────────────────────────
-- Max 30 messages per minute per sender in any single thread.
-- Enforced by a BEFORE INSERT trigger so the application never
-- has to track this — it surfaces as a PostgreSQL exception.

create or replace function enforce_message_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  select count(*) into v_count
  from messages
  where sender_id  = new.sender_id
    and thread_id  = new.thread_id
    and sent_at   >= now() - interval '1 minute';

  if v_count >= 30 then
    raise exception 'message_rate_limit_exceeded'
      using hint = 'You are sending messages too quickly. Please wait a moment.';
  end if;

  return new;
end;
$$;

create trigger trg_messages_rate_limit
  before insert on messages
  for each row execute function enforce_message_rate_limit();

-- ── Validate sender membership before insert ─────────────────────────────────
-- Prevents a user from spoofing sender_id or messaging without a valid match.

create or replace function validate_message_sender()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Sender must be auth.uid() — enforced by RLS, but double-checked here
  if new.sender_id <> auth.uid() then
    raise exception 'message_invalid_sender'
      using hint = 'You cannot send messages on behalf of another user.';
  end if;

  -- The underlying match must still be active
  if not exists (
    select 1
    from message_threads mt
    join matches m on m.id = mt.match_id
    where mt.id = new.thread_id
      and m.is_active = true
      and (m.profile_a_id = new.sender_id or m.profile_b_id = new.sender_id)
  ) then
    raise exception 'message_no_active_match'
      using hint = 'You can only message people you have an active match with.';
  end if;

  -- Neither participant has blocked the other
  if exists (
    select 1 from blocks b
    join message_threads mt on mt.id = new.thread_id
    join matches m          on m.id  = mt.match_id
    where (
      (b.blocker_id = new.sender_id and b.blocked_id in (m.profile_a_id, m.profile_b_id))
      or
      (b.blocked_id = new.sender_id and b.blocker_id in (m.profile_a_id, m.profile_b_id))
    )
  ) then
    raise exception 'message_blocked'
      using hint = 'You cannot message this person.';
  end if;

  return new;
end;
$$;

create trigger trg_messages_validate_sender
  before insert on messages
  for each row execute function validate_message_sender();

-- ── Enable Supabase Realtime for messages ─────────────────────────────────────
-- Add the messages table to the supabase_realtime publication so that
-- INSERT events are streamed to subscribed clients.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table messages;
  end if;
end;
$$;

-- Also enable Realtime on message_threads so the hub can update last_message_at
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and tablename = 'message_threads'
  ) then
    alter publication supabase_realtime add table message_threads;
  end if;
end;
$$;
