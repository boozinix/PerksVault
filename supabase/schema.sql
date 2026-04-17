-- ============================================================
-- PerksVault — Database Schema v2
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================

-- ============================================================
-- TABLE 1: cards — Global card catalog
-- ============================================================
create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text not null,
  network text,
  annual_fee numeric,
  gradient_key text default 'default',
  image_path text,                    -- path to card artwork in assets/cards/
  bank_logo_path text,                -- path to issuer logo in assets/banks/
  card_type text default 'personal',  -- personal | business
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE 2: benefits — Per-card benefit definitions
-- ============================================================
create table if not exists benefits (
  id uuid primary key default gen_random_uuid(),
  card_id uuid references cards(id) on delete cascade,
  title text not null,
  description text,
  value numeric,
  frequency text not null,           -- monthly | quarterly | semi-annual | annual | multi-year
  reset_logic text not null,         -- calendar_month | calendar_year | account_anniversary
  reset_month integer,               -- 1=Jan for calendar_year resets
  period_years integer default 1,    -- for multi-year benefits (e.g. 4 for Global Entry)
  reminder_default_days integer default 7,
  category text,                     -- travel | dining | entertainment | wellness | retail
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE 3: user_cards — Cards saved by each user
-- ============================================================
create table if not exists user_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  card_id uuid references cards(id),
  last_four text,
  application_date date not null,
  nickname text,
  created_at timestamptz default now()
);

-- ============================================================
-- TABLE 4: reminders — Per-user benefit reminders
-- ============================================================
create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  user_card_id uuid references user_cards(id) on delete cascade,
  benefit_id uuid references benefits(id),
  period_label text,
  period_start date,
  period_end date,
  remind_at date,
  status text default 'pending',     -- pending | used | snoozed | expired
  snoozed_until date,
  amount_used numeric default 0,
  notifications_enabled boolean default true,
  remind_via_email boolean default true,
  remind_via_push boolean default true,
  created_at timestamptz default now()
);

-- ============================================================
-- TABLE 5: subscriptions — Stripe billing state per user
-- ============================================================
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade unique,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan text default 'free',          -- free | pro
  status text default 'active',      -- active | past_due | canceled | trialing
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- TABLE 6: health_logs — System health check records
-- ============================================================
create table if not exists health_logs (
  id uuid primary key default gen_random_uuid(),
  service text not null,             -- supabase | stripe | resend | inngest
  status text not null,              -- ok | degraded | down
  latency_ms integer,
  message text,
  checked_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- cards: publicly readable, admin-writable via service role
alter table cards enable row level security;
drop policy if exists "Cards are publicly readable" on cards;
create policy "Cards are publicly readable" on cards
  for select using (true);

-- benefits: publicly readable, admin-writable via service role
alter table benefits enable row level security;
drop policy if exists "Benefits are publicly readable" on benefits;
create policy "Benefits are publicly readable" on benefits
  for select using (true);

-- user_cards: users see only their own
alter table user_cards enable row level security;
drop policy if exists "Users own their cards" on user_cards;
create policy "Users own their cards" on user_cards
  for all using (auth.uid() = user_id);

-- reminders: users see only their own
alter table reminders enable row level security;
drop policy if exists "Users own their reminders" on reminders;
create policy "Users own their reminders" on reminders
  for all using (auth.uid() = user_id);

-- subscriptions: users see only their own
alter table subscriptions enable row level security;
drop policy if exists "Users own their subscription" on subscriptions;
create policy "Users own their subscription" on subscriptions
  for all using (auth.uid() = user_id);

-- health_logs: admin-only read (no RLS for now — service role only)
alter table health_logs enable row level security;
drop policy if exists "Health logs: no public access" on health_logs;
create policy "Health logs: no public access" on health_logs
  for select using (false);

-- ============================================================
-- UPDATED_AT trigger function
-- ============================================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists cards_updated_at on cards;
create trigger cards_updated_at before update on cards
  for each row execute function update_updated_at();

drop trigger if exists benefits_updated_at on benefits;
create trigger benefits_updated_at before update on benefits
  for each row execute function update_updated_at();

drop trigger if exists subscriptions_updated_at on subscriptions;
create trigger subscriptions_updated_at before update on subscriptions
  for each row execute function update_updated_at();
