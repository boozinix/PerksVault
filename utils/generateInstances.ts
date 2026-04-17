/**
 * generateInstances.ts
 *
 * Cadence engine: given a user_card row, generates all reminder rows
 * for each benefit attached to that card. Called when a user saves a card.
 *
 * Frequencies:
 *   monthly      → 12 rows, one per calendar month of the current year
 *   quarterly    → 4 rows, Q1–Q4 of current year
 *   semi-annual  → 2 rows, H1 (Jan–Jun) and H2 (Jul–Dec) of current year
 *   annual       → 1 row; calendar_year=Jan–Dec, account_anniversary=from app date
 *   multi-year   → 1 row from application_date spanning period_years
 */

import {
  startOfMonth, endOfMonth, addMonths,
  startOfYear, endOfYear,
  addYears, subDays,
  format, parseISO, setMonth, setDate,
  startOfQuarter, endOfQuarter, addQuarters,
} from 'date-fns';
import { supabase } from '@/lib/supabase';
import { scheduleNotificationsForReminders } from './notifications';

type Benefit = {
  id: string;
  title: string;
  value: number | null;
  frequency: string;
  reset_logic: string;
  reset_month: number | null;
  period_years: number;
  reminder_default_days: number;
};

type ReminderInsert = {
  user_id: string;
  user_card_id: string;
  benefit_id: string;
  period_label: string;
  period_start: string;
  period_end: string;
  remind_at: string;
  status: 'pending';
};

function fmt(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

function remindAt(periodEnd: Date, daysBeforeEnd: number): Date {
  // Simple: remind N days before period ends
  return subDays(periodEnd, daysBeforeEnd);
}

function isPastPeriod(periodEnd: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return periodEnd < today;
}

function generateForBenefit(
  benefit: Benefit,
  userId: string,
  userCardId: string,
  applicationDate: Date,
  referenceYear = new Date().getFullYear()
): ReminderInsert[] {
  const rows: ReminderInsert[] = [];
  const days = benefit.reminder_default_days;

  switch (benefit.frequency) {
    case 'monthly': {
      // Only generate rows for months whose period_end is today or in the future
      for (let month = 0; month < 12; month++) {
        const start = startOfMonth(new Date(referenceYear, month, 1));
        const end = endOfMonth(start);
        if (isPastPeriod(end)) continue; // skip already-ended months
        rows.push({
          user_id: userId,
          user_card_id: userCardId,
          benefit_id: benefit.id,
          period_label: format(start, 'MMMM yyyy'),
          period_start: fmt(start),
          period_end: fmt(end),
          remind_at: fmt(remindAt(end, days)),
          status: 'pending',
        });
      }
      break;
    }

    case 'quarterly': {
      // Only generate quarters whose period_end is today or in the future
      for (let q = 0; q < 4; q++) {
        const startOfQ = startOfQuarter(addQuarters(new Date(referenceYear, 0, 1), q));
        const endOfQ = endOfQuarter(startOfQ);
        if (isPastPeriod(endOfQ)) continue;
        rows.push({
          user_id: userId,
          user_card_id: userCardId,
          benefit_id: benefit.id,
          period_label: `Q${q + 1} ${referenceYear}`,
          period_start: fmt(startOfQ),
          period_end: fmt(endOfQ),
          remind_at: fmt(remindAt(endOfQ, days)),
          status: 'pending',
        });
      }
      break;
    }

    case 'semi-annual': {
      // H1: Jan 1 – Jun 30, H2: Jul 1 – Dec 31 — skip if already ended
      const h1Start = new Date(referenceYear, 0, 1);
      const h1End = new Date(referenceYear, 5, 30);
      const h2Start = new Date(referenceYear, 6, 1);
      const h2End = new Date(referenceYear, 11, 31);

      if (!isPastPeriod(h1End)) {
        rows.push({
          user_id: userId,
          user_card_id: userCardId,
          benefit_id: benefit.id,
          period_label: `H1 ${referenceYear}`,
          period_start: fmt(h1Start),
          period_end: fmt(h1End),
          remind_at: fmt(remindAt(h1End, days)),
          status: 'pending',
        });
      }
      if (!isPastPeriod(h2End)) {
        rows.push({
          user_id: userId,
          user_card_id: userCardId,
          benefit_id: benefit.id,
          period_label: `H2 ${referenceYear}`,
          period_start: fmt(h2Start),
          period_end: fmt(h2End),
          remind_at: fmt(remindAt(h2End, days)),
          status: 'pending',
        });
      }
      break;
    }

    case 'annual': {
      if (benefit.reset_logic === 'calendar_year') {
        // Jan 1 – Dec 31 of reference year
        const start = new Date(referenceYear, 0, 1);
        const end = new Date(referenceYear, 11, 31);
        rows.push({
          user_id: userId,
          user_card_id: userCardId,
          benefit_id: benefit.id,
          period_label: String(referenceYear),
          period_start: fmt(start),
          period_end: fmt(end),
          remind_at: fmt(remindAt(end, days)),
          status: 'pending',
        });
      } else {
        // account_anniversary: from application_date to application_date + 1 year
        const start = applicationDate;
        const end = subDays(addYears(applicationDate, 1), 1);
        rows.push({
          user_id: userId,
          user_card_id: userCardId,
          benefit_id: benefit.id,
          period_label: `Year ${format(start, 'yyyy')}–${format(end, 'yyyy')}`,
          period_start: fmt(start),
          period_end: fmt(end),
          remind_at: fmt(remindAt(end, days)),
          status: 'pending',
        });
      }
      break;
    }

    case 'multi-year': {
      // e.g. Global Entry every 4 years from application_date
      const years = benefit.period_years ?? 4;
      const start = applicationDate;
      const end = subDays(addYears(applicationDate, years), 1);
      rows.push({
        user_id: userId,
        user_card_id: userCardId,
        benefit_id: benefit.id,
        period_label: `${years}-year cycle (from ${format(start, 'MMM yyyy')})`,
        period_start: fmt(start),
        period_end: fmt(end),
        remind_at: fmt(remindAt(end, days)),
        status: 'pending',
      });
      break;
    }
  }

  return rows;
}

/**
 * Main entry point. Called after a user_card is saved.
 *
 * @param userCardId  - the newly created user_cards.id
 * @param userId      - auth.users.id
 * @param cardId      - cards.id (to load benefits)
 * @param applicationDate - when the user opened the card (ISO string or Date)
 * @param benefitPrefs - optional per-benefit enabled/reminderDays overrides from the UI
 */
export async function generateInstances(
  userCardId: string,
  userId: string,
  cardId: string,
  applicationDate: Date | string,
  benefitPrefs?: Record<string, { enabled: boolean; reminderDays: number }>
): Promise<{ count: number; error: string | null }> {
  const appDate =
    applicationDate instanceof Date ? applicationDate : parseISO(applicationDate);

  // Load card name (for notification copy)
  const { data: cardData } = await supabase
    .from('cards')
    .select('name')
    .eq('id', cardId)
    .single();
  const cardName = cardData?.name ?? '';

  // Load all active benefits for this card
  const { data: benefits, error: benefitsError } = await supabase
    .from('benefits')
    .select('id, title, value, frequency, reset_logic, reset_month, period_years, reminder_default_days')
    .eq('card_id', cardId)
    .eq('is_active', true);

  if (benefitsError) return { count: 0, error: benefitsError.message };
  if (!benefits || benefits.length === 0) return { count: 0, error: null };

  // Generate rows for each benefit, respecting enabled/disabled and custom reminder days
  const allRows: ReminderInsert[] = [];
  for (const benefit of benefits) {
    const pref = benefitPrefs?.[benefit.id];
    // Skip if user explicitly disabled this benefit
    if (pref && !pref.enabled) continue;
    // Use custom reminder days from UI if provided, otherwise use benefit default
    const effectiveBenefit = pref
      ? { ...benefit, reminder_default_days: pref.reminderDays }
      : benefit;
    const rows = generateForBenefit(effectiveBenefit, userId, userCardId, appDate);
    allRows.push(...rows);
  }

  if (allRows.length === 0) return { count: 0, error: null };

  // Batch insert — select back IDs so we can schedule notifications
  const { data: inserted, error: insertError } = await supabase
    .from('reminders')
    .insert(allRows)
    .select('id, benefit_id, remind_at');

  if (insertError) return { count: 0, error: insertError.message };

  // Schedule local push notifications for each inserted reminder
  const benefitMap = new Map(benefits.map((b) => [b.id, b]));
  const notifRows = (inserted ?? []).map((row: any) => {
    const benefit = benefitMap.get(row.benefit_id);
    return {
      id: row.id,
      remind_at: row.remind_at,
      benefit_title: benefit?.title ?? '',
      card_name: cardName,
      value: benefit?.value ?? null,
    };
  });
  // Fire-and-forget — don't block on notification scheduling
  scheduleNotificationsForReminders(notifRows).catch(() => {});

  return { count: inserted?.length ?? 0, error: null };
}
