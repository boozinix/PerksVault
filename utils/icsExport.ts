/**
 * icsExport.ts
 * Generates an ICS calendar file from a user's pending reminders.
 * Works on web (download) and mobile (share sheet via expo-sharing).
 */

import { Platform } from 'react-native';
import { cacheDirectory, writeAsStringAsync } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { supabase } from '@/lib/supabase';
import { format as fmtDate, parseISO } from 'date-fns';

type ReminderRow = {
  id: string;
  remind_at: string;
  period_label: string | null;
  period_end: string;
  benefits: { title: string; value: number | null; description: string | null } | null;
  user_cards: { cards: { name: string } | null } | null;
};

function icsDate(dateStr: string): string {
  // Convert 'yyyy-MM-dd' to ICS date-only format: YYYYMMDD
  return dateStr.replace(/-/g, '');
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function buildIcsContent(reminders: ReminderRow[]): string {
  const now = new Date();
  const stamp = `${fmtDate(now, 'yyyyMMdd')}T${fmtDate(now, 'HHmmss')}Z`;

  const events = reminders.map((r) => {
    const title = r.benefits?.title ?? 'Benefit reminder';
    const card = r.user_cards?.cards?.name ?? '';
    const value = r.benefits?.value != null ? ` ($${r.benefits.value})` : '';
    const desc = r.benefits?.description ?? '';
    const period = r.period_label ? ` · ${r.period_label}` : '';

    return [
      'BEGIN:VEVENT',
      `UID:perksvault-${r.id}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(r.remind_at)}`,
      `DTEND;VALUE=DATE:${icsDate(r.period_end)}`,
      `SUMMARY:${escapeIcs(`${title}${value} — ${card}${period}`)}`,
      `DESCRIPTION:${escapeIcs(desc || `${title}${value} benefit on ${card} expires. Use it before ${r.period_end}.`)}`,
      'END:VEVENT',
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PerksVault//Benefits Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:PerksVault Benefits',
    'X-WR-CALDESC:Credit card benefit reminders from PerksVault',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export async function exportCalendar(): Promise<{ success: boolean; error?: string }> {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return { success: false, error: 'Not signed in' };

  const { data, error } = await supabase
    .from('reminders')
    .select(`
      id, remind_at, period_label, period_end,
      benefits(title, value, description),
      user_cards(cards(name))
    `)
    .eq('user_id', user.id)
    .eq('status', 'pending')
    .order('remind_at', { ascending: true });

  if (error) return { success: false, error: error.message };

  const icsContent = buildIcsContent((data ?? []) as unknown as ReminderRow[]);

  if (Platform.OS === 'web') {
    // Trigger browser download
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'perksvault-benefits.ics';
    a.click();
    URL.revokeObjectURL(url);
    return { success: true };
  }

  // Native: write to temp file and share
  const fileUri = `${cacheDirectory}perksvault-benefits.ics`;
  await writeAsStringAsync(fileUri, icsContent, { encoding: 'utf8' });

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) return { success: false, error: 'Sharing not available on this device' };

  await Sharing.shareAsync(fileUri, {
    mimeType: 'text/calendar',
    dialogTitle: 'Export PerksVault Benefits',
  });

  return { success: true };
}
