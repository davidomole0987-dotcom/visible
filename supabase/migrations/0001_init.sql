-- ════════════════════════════════════════════════════════════════
-- DVYZE — initial schema
-- Every user-owned table carries user_id and is protected by RLS so a
-- user can only ever read or write their own rows.
-- Catalogue tables (retailers, retailer_products, trend_stories…) are
-- world-readable and written only by the service role.
-- ════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

-- ─── helpers ────────────────────────────────────────────────────
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ─── profiles ───────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  city text,
  latitude double precision,
  longitude double precision,
  currency text not null default 'GBP',
  onboarded boolean not null default false,
  recommendation_weights jsonb not null default
    '{"style":25,"wardrobe":25,"budget":20,"trend":15,"versatility":15}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── style ──────────────────────────────────────────────────────
create table public.style_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  aesthetics text[] not null default '{}',
  favourite_colours text[] not null default '{}',
  disliked_colours text[] not null default '{}',
  preferred_fits text[] not null default '{}',
  favourite_retailers text[] not null default '{}',
  sizes jsonb not null default '{}',
  height_cm int,
  lifestyle text,
  typical_occasions text[] not null default '{}',
  monthly_budget numeric(10,2),
  price_min numeric(10,2),
  price_max numeric(10,2),
  inspiration text,
  inspiration_images text[] not null default '{}',
  learned_signals jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table public.user_favourite_brands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  brand text not null,
  created_at timestamptz not null default now(),
  unique (user_id, brand)
);

-- ─── wardrobe ───────────────────────────────────────────────────
create table public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  brand text,
  category text not null,
  colour text,
  size text,
  fit text,
  purchase_price numeric(10,2),
  purchase_date date,
  seasons text[] not null default '{}',
  occasions text[] not null default '{}',
  notes text,
  purchase_url text,
  wear_count int not null default 0,
  last_worn date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index wardrobe_items_user_idx on public.wardrobe_items (user_id, category);

create table public.wardrobe_item_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.wardrobe_items(id) on delete cascade,
  url text not null,
  storage_path text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index wardrobe_item_images_item_idx on public.wardrobe_item_images (item_id, position);

create table public.outfit_combinations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  item_ids uuid[] not null default '{}',
  occasion text,
  notes text,
  source text not null default 'manual', -- manual | stylist
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.occasions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null default 'other',
  date date not null,
  location text,
  dress_code text,
  notes text,
  outfit_id uuid references public.outfit_combinations(id) on delete set null,
  shopping_needs text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index occasions_user_date_idx on public.occasions (user_id, date);

create table public.outfit_calendar (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  outfit_id uuid references public.outfit_combinations(id) on delete set null,
  item_ids uuid[] not null default '{}',
  occasion_id uuid references public.occasions(id) on delete set null,
  packing_list text,
  notes text,
  worn boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index outfit_calendar_user_date_idx on public.outfit_calendar (user_id, date);

-- ─── money ──────────────────────────────────────────────────────
create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  monthly_limit numeric(10,2) not null default 200,
  annual_limit numeric(10,2),
  savings_goal_name text,
  savings_goal_amount numeric(10,2),
  savings_goal_saved numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  description text not null,
  amount numeric(10,2) not null check (amount >= 0),
  category text not null,
  retailer text,
  date date not null,
  wardrobe_item_id uuid references public.wardrobe_items(id) on delete set null,
  planned boolean not null default false,
  created_at timestamptz not null default now()
);
create index transactions_user_date_idx on public.transactions (user_id, date desc);

-- ─── catalogue (shared, service-role writes) ────────────────────
create table public.retailers (
  id text primary key,                -- slug, e.g. 'cos'
  name text not null,
  url text not null,
  country text not null default 'GB',
  price_tier text,
  integration text not null default 'none', -- none | affiliate_awin | affiliate_rakuten | api | feed
  integration_status text not null default 'not_connected',
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.retailer_products (
  id uuid primary key default gen_random_uuid(),
  retailer_id text not null references public.retailers(id) on delete cascade,
  external_id text not null,
  name text not null,
  brand text,
  category text,
  colour text,
  price numeric(10,2),
  sale_price numeric(10,2),
  currency text not null default 'GBP',
  image_url text,
  product_url text not null,
  affiliate_url text,
  sizes_verified text[],
  availability text not null default 'unknown', -- in_stock | low_stock | out_of_stock | unknown
  sponsored boolean not null default false,
  trend_tags text[] not null default '{}',
  is_sample boolean not null default false,
  discovered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (retailer_id, external_id)
);
create index retailer_products_cat_idx on public.retailer_products (category, price);

create table public.product_price_history (
  id bigserial primary key,
  product_id uuid not null references public.retailer_products(id) on delete cascade,
  price numeric(10,2) not null,
  observed_at timestamptz not null default now()
);
create index product_price_history_idx on public.product_price_history (product_id, observed_at desc);

create table public.product_availability (
  id bigserial primary key,
  product_id uuid not null references public.retailer_products(id) on delete cascade,
  size text,
  status text not null,
  observed_at timestamptz not null default now()
);

create table public.trend_sources (
  id text primary key,
  name text not null,
  url text not null,
  kind text not null default 'publication'
);

create table public.trend_stories (
  id uuid primary key default gen_random_uuid(),
  source_id text references public.trend_sources(id),
  headline text not null,
  summary text,
  why_it_matters text,
  image_url text,
  image_credit text,
  source_url text not null unique,
  published_at timestamptz,
  trend text,
  trend_stage text, -- emerging | established | viral | seasonal | declining
  signal_type text not null default 'qualitative', -- verified | qualitative
  fetched_at timestamptz not null default now()
);
create index trend_stories_pub_idx on public.trend_stories (published_at desc);

-- ─── per-user commerce ──────────────────────────────────────────
create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.retailer_products(id) on delete set null,
  name text not null,
  brand text,
  retailer text,
  current_price numeric(10,2),
  target_price numeric(10,2),
  image_url text,
  product_url text,
  priority text not null default 'medium',
  category text,
  size_preference text,
  alert_price_drop boolean not null default true,
  alert_back_in_stock boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.retailer_products(id) on delete cascade,
  score numeric(5,2) not null,
  breakdown jsonb not null,
  label text,
  explanation text,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.recommendation_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  action text not null check (action in ('like','save','reject','hide')),
  created_at timestamptz not null default now()
);
create index recommendation_feedback_user_idx on public.recommendation_feedback (user_id, created_at desc);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  plan text,              -- monthly | annual
  status text not null default 'inactive', -- active | trialing | past_due | canceled | inactive
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.grooming_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  brand text,
  kind text not null, -- skincare | fragrance | haircare | grooming
  routine_step text,  -- morning | evening | weekly
  owned boolean not null default true,
  price numeric(10,2),
  notes text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── updated_at triggers ────────────────────────────────────────
do $$ declare t text; begin
  foreach t in array array['profiles','style_preferences','wardrobe_items','outfit_combinations',
    'occasions','outfit_calendar','budgets','wishlist_items','subscriptions','grooming_items','retailer_products']
  loop
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- ─── row-level security ─────────────────────────────────────────
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

do $$ declare t text; begin
  foreach t in array array['style_preferences','user_favourite_brands','wardrobe_items','wardrobe_item_images',
    'outfit_combinations','occasions','outfit_calendar','budgets','transactions','wishlist_items',
    'recommendations','recommendation_feedback','notifications','grooming_items']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- Subscriptions: users may read their own row; only the service role (Stripe webhook) writes.
alter table public.subscriptions enable row level security;
create policy "read own subscription" on public.subscriptions for select using (auth.uid() = user_id);

-- Shared catalogue: readable by anyone signed in, written by service role only.
do $$ declare t text; begin
  foreach t in array array['retailers','retailer_products','product_price_history','product_availability','trend_sources','trend_stories']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
  end loop;
end $$;

-- ─── storage ────────────────────────────────────────────────────
insert into storage.buckets (id, name, public) values ('wardrobe', 'wardrobe', false)
  on conflict (id) do nothing;

create policy "own wardrobe files read" on storage.objects for select
  using (bucket_id = 'wardrobe' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "own wardrobe files write" on storage.objects for insert
  with check (bucket_id = 'wardrobe' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "own wardrobe files delete" on storage.objects for delete
  using (bucket_id = 'wardrobe' and auth.uid()::text = (storage.foldername(name))[1]);

-- ─── retailer directory seed (no live integrations yet) ─────────
insert into public.retailers (id, name, url, price_tier) values
  ('zara','Zara','https://www.zara.com/uk/','high-street'),
  ('cos','COS','https://www.cos.com/en-gb','premium high-street'),
  ('arket','ARKET','https://www.arket.com/en-gb','premium high-street'),
  ('uniqlo','UNIQLO','https://www.uniqlo.com/uk/en/','high-street'),
  ('weekday','Weekday','https://www.weekday.com/en-gb','high-street'),
  ('mango','Mango','https://shop.mango.com/gb/en/h/men','high-street'),
  ('asos','ASOS','https://www.asos.com/men/','marketplace'),
  ('end','END.','https://www.endclothing.com/gb','designer'),
  ('flannels','Flannels','https://www.flannels.com/men','designer'),
  ('selfridges','Selfridges','https://www.selfridges.com/GB/en/cat/mens/','luxury'),
  ('mrporter','MR PORTER','https://www.mrporter.com/en-gb/','luxury'),
  ('reiss','Reiss','https://www.reiss.com/men','premium'),
  ('abercrombie','Abercrombie & Fitch','https://www.abercrombie.com/shop/uk/mens','mid-market'),
  ('ssense','SSENSE','https://www.ssense.com/en-gb/men','designer')
on conflict (id) do nothing;
