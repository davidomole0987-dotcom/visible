-- DVYZE waitlist. Only the server (service role key) can read or write it.
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and position('@' in email) > 1),
  lane text check (lane in ('Streetwear', 'Smart casual', 'High fashion', 'Bit of everything')),
  source text,
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
-- No policies on purpose: the public anon key cannot read the list.
