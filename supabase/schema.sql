
-- ClipHub — Supabase schema (Phase 1: static rebuild, zero-budget backend)
-- Paste this whole file into Supabase Dashboard -> SQL Editor -> Run.

-- 1. Profiles: one row per auth.users row, extra ClipHub-specific fields.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('clipper','company','admin')),
  display_name text not null default '',
  company_name text,
  company_website text,
  company_verification_status text check (company_verification_status in ('pending','verified','rejected')),
  subscription_tier text check (subscription_tier in ('FREE','PLUS','MAX')) default 'FREE',
  created_at timestamptz not null default now()
);

-- 2. Campaigns created by companies.
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  title text not null,
  description text not null default '',
  category text not null default 'Другое',
  platforms text[] not null default '{}',
  rate_per_1000 numeric not null default 0,
  budget_total numeric not null default 0,
  budget_spent numeric not null default 0,
  min_views int not null default 0,
  requirements text not null default '',
  status text not null check (status in ('pending_review','active','paused','completed','rejected')) default 'pending_review',
  created_at timestamptz not null default now()
);

-- 3. Clips submitted by clippers against a campaign.
create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  campaign_title text not null,
  clipper_id uuid not null references public.profiles(id) on delete cascade,
  clipper_name text not null,
  url text not null,
  platform text not null,
  status text not null check (status in ('pending_moderation','approved','rejected','paid')) default 'pending_moderation',
  views int not null default 0,
  earnings numeric not null default 0,
  moderator_note text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Verified partner directory (subscription-gated contact list, model B).
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Без категории',
  description text not null default '',
  contact_channel text not null,
  min_views_requirement text not null default 'Не указано',
  pay_range text not null default 'Не указано',
  payout_schedule text not null default 'Не указано',
  verified boolean not null default true,
  added_at timestamptz not null default now()
);

-- 5. Manual subscription billing requests (clipper pays by transfer, admin confirms).
create table if not exists public.billing_requests (
  id uuid primary key default gen_random_uuid(),
  clipper_id uuid not null references public.profiles(id) on delete cascade,
  clipper_name text not null,
  tier text not null check (tier in ('PLUS','MAX')),
  amount numeric not null,
  reference_code text not null,
  status text not null check (status in ('pending_payment','confirmed','rejected')) default 'pending_payment',
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.clips enable row level security;
alter table public.partners enable row level security;
alter table public.billing_requests enable row level security;

-- Helper: is the current user an admin? (checked via profiles, not a custom claim)
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- profiles: everyone authenticated can read all profiles (needed to show
-- company names on campaigns, clipper names on clips); a user can only
-- insert/update their own row; admins can update any row (verification).
create policy "profiles_select_all" on public.profiles for select using (auth.role() = 'authenticated');
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own_or_admin" on public.profiles for update using (auth.uid() = id or public.is_admin());

-- campaigns: everyone can read active campaigns; the owning company can
-- read/update/insert their own regardless of status; admins can update any.
create policy "campaigns_select_active_or_own_or_admin" on public.campaigns for select using (
  status = 'active' or company_id = auth.uid() or public.is_admin()
);
create policy "campaigns_insert_own_company" on public.campaigns for insert with check (company_id = auth.uid());
create policy "campaigns_update_own_or_admin" on public.campaigns for update using (company_id = auth.uid() or public.is_admin());

-- clips: a clipper can read/insert their own; the campaign's owning company
-- can read/update clips against their campaigns; admins can read/update all.
create policy "clips_select_own_or_campaign_owner_or_admin" on public.clips for select using (
  clipper_id = auth.uid()
  or public.is_admin()
  or exists (select 1 from public.campaigns c where c.id = clips.campaign_id and c.company_id = auth.uid())
);
create policy "clips_insert_own" on public.clips for insert with check (clipper_id = auth.uid());
create policy "clips_update_campaign_owner_or_admin" on public.clips for update using (
  public.is_admin()
  or exists (select 1 from public.campaigns c where c.id = clips.campaign_id and c.company_id = auth.uid())
);

-- partners: readable by everyone authenticated; only admins write.
create policy "partners_select_all" on public.partners for select using (auth.role() = 'authenticated');
create policy "partners_write_admin" on public.partners for all using (public.is_admin());

-- billing_requests: a clipper can read/insert their own; admins can read/update all.
create policy "billing_select_own_or_admin" on public.billing_requests for select using (clipper_id = auth.uid() or public.is_admin());
create policy "billing_insert_own" on public.billing_requests for insert with check (clipper_id = auth.uid());
create policy "billing_update_admin" on public.billing_requests for update using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Make the first real admin manually, AFTER you register your own account
-- through the running site (sign up as "клиппер" with your own email/pass —
-- role doesn't matter yet, you're about to overwrite it). Then run:
--
--   update public.profiles set role = 'admin' where id =
--     (select id from auth.users where email = 'YOUR_EMAIL_HERE');
--
-- Do this once, for yourself, after the SQL above has run successfully.
-- ---------------------------------------------------------------------------
