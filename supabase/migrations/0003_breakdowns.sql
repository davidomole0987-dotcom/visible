-- "Where's that from?" breakdowns. Public pages for TikTok links; uploads are never stored.
create table if not exists public.breakdowns (
  id text primary key,
  source_url text unique,
  platform text not null default 'tiktok',
  video_id text,
  author text,
  author_url text,
  title text,
  items jsonb not null default '[]'::jsonb,
  verified boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.breakdown_log (
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists breakdown_log_ip_time on public.breakdown_log (ip_hash, created_at);
alter table public.breakdowns enable row level security;
alter table public.breakdown_log enable row level security;
grant select, insert, update, delete on public.breakdowns to service_role;
grant select, insert, delete on public.breakdown_log to service_role;
