import { supabase } from '@/lib/supabase';
import type { Benefit } from '@/lib/database.types';

interface ReminderRow {
  user_id: string;
  user_card_id: string;
  benefit_id: string;
  period_label: string;
  period_start: string;
  period_end: string;
  remind_at: string;
  status: string;
  notifications_enabled: boolean;
  remind_via_email: boolean;
  remind_via_push: boolean;
  remind_via_ics: boolean;
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(d: Date, days: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + days);
  return result;
}

function lastDayOfMonth(year: number, month: number): Date {
  return new Date(year, month + 1, 0);
}

function getMonthLabel(year: number, month: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[month]} ${year}`;
}

function generateMonthlyReminders(
  benefit: Benefit,
  userId: string,
  userCardId: string,
  year: number
): ReminderRow[] {
  const rows: ReminderRow[] = [];
  for (let month = 0; month < 12; month++) {
    const periodStart = new Date(year, month, 1);
    const periodEnd = lastDayOfMonth(year, month);
    const remindAt = addDays(periodEnd, -benefit.reminder_default_days);

    rows.push({
      user_id: userId,
      user_card_id: userCardId,
      benefit_id: benefit.id,
      period_label: getMonthLabel(year, month),
      period_start: formatDate(periodStart),
      period_end: formatDate(periodEnd),
      remind_at: formatDate(remindAt),
      status: 'pending',
      notifications_enabled: true,
      remind_via_email: true,
      remind_via_push: true,
      remind_via_ics: false,
    });
  }
  return rows;
}

function generateQuarterlyReminders(
  benefit: Benefit,
  userId: string,
  userCardId: string,
  year: number
): ReminderRow[] {
  const quarters = [
    { label: `Q1 ${year}`, startMonth: 0, endMonth: 2 },
    { label: `Q2 ${year}`, startMonth: 3, endMonth: 5 },
    { label: `Q3 ${year}`, startMonth: 6, endMonth: 8 },
    { label: `Q4 ${year}`, startMonth: 9, endMonth: 11 },
  ];

  return quarters.map((q) => {
    const periodStart = new Date(year, q.startMonth, 1);
    const periodEnd = lastDayOfMonth(year, q.endMonth);
    const remindAt = addDays(periodEnd, -benefit.reminder_default_days);

    return {
      user_id: userId,
      user_card_id: userCardId,
      benefit_id: benefit.id,
      period_label: q.label,
      period_start: formatDate(periodStart),
      period_end: formatDate(periodEnd),
      remind_at: formatDate(remindAt),
      status: 'pending',
      notifications_enabled: true,
      remind_via_email: true,
      remind_via_push: true,
      remind_via_ics: false,
    };
  });
}

function generateSemiAnnualReminders(
  benefit: Benefit,
  userId: string,
  userCardId: string,
  year: number
): ReminderRow[] {
  const halves = [
    { label: `H1 ${year}`, startMonth: 0, endMonth: 5 },
    { label: `H2 ${year}`, startMonth: 6, endMonth: 11 },
  ];

  return halves.map((h) => {
    const periodStart = new Date(year, h.startMonth, 1);
    const periodEnd = lastDayOfMonth(year, h.endMonth);
    const remindAt = addDays(periodEnd, -benefit.reminder_default_days);

    return {
      user_id: userId,
      user_card_id: userCardId,
      benefit_id: benefit.id,
      period_label: h.label,
      period_start: formatDate(periodStart),
      period_end: formatDate(periodEnd),
      remind_at: formatDate(remindAt),
      status: 'pending',
      notifications_enabled: true,
      remind_via_email: true,
      remind_via_push: true,
      remind_via_ics: false,
    };
  });
}

function generateAnnualReminders(
  benefit: Benefit,
  userId: string,
  userCardId: string,
  year: number,
  applicationDate?: Date
): ReminderRow[] {
  let periodStart: Date;
  let periodEnd: Date;
  let label: string;

  if (benefit.reset_logic === 'account_anniversary' && applicationDate) {
    const annivMonth = applicationDate.getMonth();
    const annivDay = applicationDate.getDate();
    periodStart = new Date(year, annivMonth, annivDay);
    periodEnd = new Date(year + 1, annivMonth, annivDay - 1);
    label = `${year}-${year + 1}`;
  } else {
    periodStart = new Date(year, 0, 1);
    periodEnd = new Date(year, 11, 31);
    label = `${year}`;
  }

  const remindAt = addDays(periodEnd, -benefit.reminder_default_days);

  return [{
    user_id: userId,
    user_card_id: userCardId,
    benefit_id: benefit.id,
    period_label: label,
    period_start: formatDate(periodStart),
    period_end: formatDate(periodEnd),
    remind_at: formatDate(remindAt),
    status: 'pending',
    notifications_enabled: true,
    remind_via_email: true,
    remind_via_push: true,
    remind_via_ics: false,
  }];
}

function generateMultiYearReminders(
  benefit: Benefit,
  userId: string,
  userCardId: string,
  year: number,
  applicationDate?: Date
): ReminderRow[] {
  const periodYears = benefit.period_years || 4;
  let periodStart: Date;
  let periodEnd: Date;

  if (benefit.reset_logic === 'account_anniversary' && applicationDate) {
    const annivMonth = applicationDate.getMonth();
    const annivDay = applicationDate.getDate();
    // Find the most recent anniversary period
    let startYear = applicationDate.getFullYear();
    while (startYear + periodYears <= year) {
      startYear += periodYears;
    }
    periodStart = new Date(startYear, annivMonth, annivDay);
    periodEnd = new Date(startYear + periodYears, annivMonth, annivDay - 1);
  } else {
    periodStart = new Date(year, 0, 1);
    periodEnd = new Date(year + periodYears - 1, 11, 31);
  }

  const remindAt = addDays(periodEnd, -benefit.reminder_default_days);

  return [{
    user_id: userId,
    user_card_id: userCardId,
    benefit_id: benefit.id,
    period_label: `${periodStart.getFullYear()}-${periodEnd.getFullYear()}`,
    period_start: formatDate(periodStart),
    period_end: formatDate(periodEnd),
    remind_at: formatDate(remindAt),
    status: 'pending',
    notifications_enabled: true,
    remind_via_email: true,
    remind_via_push: true,
    remind_via_ics: false,
  }];
}

export async function generateReminders(
  userCardId: string,
  benefits: Benefit[],
  applicationDate: string,
  userId: string
): Promise<void> {
  const year = new Date().getFullYear();
  const appDate = new Date(applicationDate);
  const allRows: ReminderRow[] = [];

  for (const benefit of benefits) {
    switch (benefit.frequency) {
      case 'monthly':
        allRows.push(...generateMonthlyReminders(benefit, userId, userCardId, year));
        break;
      case 'quarterly':
        allRows.push(...generateQuarterlyReminders(benefit, userId, userCardId, year));
        break;
      case 'semi-annual':
        allRows.push(...generateSemiAnnualReminders(benefit, userId, userCardId, year));
        break;
      case 'annual':
        allRows.push(...generateAnnualReminders(benefit, userId, userCardId, year, appDate));
        break;
      case 'multi-year':
        allRows.push(...generateMultiYearReminders(benefit, userId, userCardId, year, appDate));
        break;
    }
  }

  // Batch insert in chunks of 100
  for (let i = 0; i < allRows.length; i += 100) {
    const chunk = allRows.slice(i, i + 100);
    const { error } = await supabase.from('reminders').insert(chunk);
    if (error) throw error;
  }
}
