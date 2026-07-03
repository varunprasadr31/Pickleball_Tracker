create extension if not exists pgcrypto;

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  played_on date not null,
  partner_name text,
  opponents text[] not null default '{}',
  score_for integer not null check (score_for >= 0),
  score_against integer not null check (score_against >= 0),
  result text not null check (result in ('win', 'loss')),
  missed_bad_serves integer not null default 0 check (missed_bad_serves >= 0),
  net_return_errors integer not null default 0 check (net_return_errors >= 0),
  notes text,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists games_handle_updated_at on public.games;

create trigger games_handle_updated_at
before update on public.games
for each row
execute procedure public.handle_updated_at();

alter table public.games enable row level security;

create policy "Users can read their own games"
on public.games
for select
using (auth.uid() = user_id);

create policy "Users can insert their own games"
on public.games
for insert
with check (auth.uid() = user_id);

create policy "Users can update their own games"
on public.games
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own games"
on public.games
for delete
using (auth.uid() = user_id);
