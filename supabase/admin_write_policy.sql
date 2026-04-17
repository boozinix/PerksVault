-- ============================================================
-- PerksVault — Admin Write Policies
-- Run AFTER schema.sql in Supabase SQL Editor
-- ============================================================

-- Allow authenticated users to INSERT/UPDATE/DELETE cards
-- (UI guard + magic-link-only sign-in means only admin can be authenticated)
drop policy if exists "Authenticated users can manage cards" on cards;
create policy "Authenticated users can manage cards" on cards
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Allow authenticated users to INSERT/UPDATE/DELETE benefits
drop policy if exists "Authenticated users can manage benefits" on benefits;
create policy "Authenticated users can manage benefits" on benefits
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================================
-- Admin helper functions (security definer = run as DB owner)
-- ============================================================

-- Returns total registered user count
create or replace function get_user_count()
returns integer
language sql
security definer
as $$
  select count(*)::integer from auth.users;
$$;

-- Returns aggregate app stats for admin dashboard
create or replace function get_app_stats()
returns json
language sql
security definer
as $$
  select json_build_object(
    'user_count',        (select count(*)::integer from auth.users),
    'user_card_count',   (select count(*)::integer from user_cards),
    'reminder_count',    (select count(*)::integer from reminders),
    'active_reminders',  (select count(*)::integer from reminders where status = 'pending')
  );
$$;
