-- ============================================================
-- Cleanup: delete reminders for periods that already ended
-- Run once in Supabase SQL Editor after upgrading generateInstances
-- ============================================================

-- Remove pending reminders whose period_end is before today
-- (these are Jan/Feb/Mar rows that were incorrectly generated mid-year)
DELETE FROM reminders
WHERE status = 'pending'
  AND period_end < CURRENT_DATE;

-- Verify what's left
SELECT
  b.title,
  r.period_label,
  r.period_end,
  r.remind_at,
  r.status
FROM reminders r
JOIN benefits b ON b.id = r.benefit_id
ORDER BY r.remind_at;
