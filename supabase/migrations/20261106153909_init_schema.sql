create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  job text,
  bio text,
  created_at timestamptz not null default now()
);

create table public.themes (
  id text primary key,          -- 'tech', 'photo', 'minimal'...
  label text not null
);

create table public.portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  theme_id text not null references public.themes(id),
  title text not null,
  description text,
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.contacts (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);
