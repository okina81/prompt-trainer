-- PromptTrainer initial schema
-- Run this in the Supabase SQL Editor (or via `supabase db push`).

-- ── profiles ────────────────────────────────────────────────────────────────
-- One row per user. Holds the public nickname shown on the leaderboard.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nickname   text,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Anyone (even anon) may read profiles so nicknames can be displayed.
create policy "profiles are readable by everyone"
  on public.profiles for select
  using (true);

create policy "users manage their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "users update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ── history ─────────────────────────────────────────────────────────────────
-- Every evaluated attempt. Private to its owner.
create table if not exists public.history (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  challenge_id    text not null,
  challenge_title text not null,
  prompt          text not null,
  scores          jsonb not null,
  feedback        text not null default '',
  tips            jsonb not null default '[]'::jsonb,
  total_score     int  not null,
  created_at      timestamptz not null default now()
);

alter table public.history enable row level security;

create policy "users read their own history"
  on public.history for select
  using (auth.uid() = user_id);

create policy "users insert their own history"
  on public.history for insert
  with check (auth.uid() = user_id);

create index if not exists history_user_created_idx
  on public.history (user_id, created_at desc);

-- ── leaderboard ─────────────────────────────────────────────────────────────
-- Opt-in score submissions. Readable by everyone, writable only by the owner.
create table if not exists public.leaderboard (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nickname        text not null,
  challenge_id    text not null,
  challenge_title text not null,
  total_score     int  not null,
  created_at      timestamptz not null default now()
);

alter table public.leaderboard enable row level security;

create policy "leaderboard is readable by everyone"
  on public.leaderboard for select
  using (true);

create policy "users insert their own leaderboard entries"
  on public.leaderboard for insert
  with check (auth.uid() = user_id);

create index if not exists leaderboard_score_idx
  on public.leaderboard (total_score desc);
