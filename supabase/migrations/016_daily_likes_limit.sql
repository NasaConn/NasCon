-- ============================================================
-- Migration 016 — Daily likes limit
-- ============================================================
-- Free tier: 20 likes per calendar day (UTC).
-- A server-side function enforces this before the insert goes through.
-- The trigger fires BEFORE INSERT on likes and raises an exception
-- if the daily quota is exceeded.
-- ============================================================

-- ── Configuration table ───────────────────────────────────────────────────────
-- Allows updating limits without a migration.

create table if not exists like_config (
  key   text primary key,
  value integer not null
);

insert into like_config (key, value)
values ('daily_free_limit', 20)
on conflict (key) do nothing;

comment on table like_config is 'Runtime configuration for the likes system.';

-- ── Enforcement trigger ───────────────────────────────────────────────────────

create or replace function enforce_daily_like_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today_count integer;
  v_limit       integer;
begin
  -- Read the configured daily limit
  select value into v_limit from like_config where key = 'daily_free_limit';
  v_limit := coalesce(v_limit, 20);

  -- Count today's likes for this user (UTC calendar day)
  select count(*) into v_today_count
  from likes
  where liker_id  = new.liker_id
    and created_at >= date_trunc('day', now() at time zone 'UTC')
    and created_at <  date_trunc('day', now() at time zone 'UTC') + interval '1 day';

  if v_today_count >= v_limit then
    raise exception 'daily_like_limit_exceeded'
      using hint = 'You have reached your daily like limit. Try again tomorrow.';
  end if;

  return new;
end;
$$;

create trigger trg_likes_daily_limit
  before insert on likes
  for each row execute function enforce_daily_like_limit();

-- RLS: like_config is read-only for all authenticated users
alter table like_config enable row level security;

create policy "like_config: authenticated read"
  on like_config for select
  to authenticated
  using (true);
