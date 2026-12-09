-- Run this SQL in your Supabase project's SQL Editor.
-- RLS allows anonymous visitors to INSERT only (no SELECT, UPDATE, or DELETE).

create table if not exists entrance_attempts (
  id uuid primary key default gen_random_uuid(),
  no_count int not null check (no_count >= 0 and no_count <= 1000),
  created_at timestamptz not null default now()
);

create table if not exists wishes (
  id uuid primary key default gen_random_uuid(),
  wish_text text not null check (char_length(wish_text) between 1 and 140),
  created_at timestamptz not null default now()
);

alter table entrance_attempts enable row level security;
alter table wishes enable row level security;

create policy "anon can insert attempts" on entrance_attempts
  for insert to anon with check (true);

create policy "anon can insert wishes" on wishes
  for insert to anon with check (true);
