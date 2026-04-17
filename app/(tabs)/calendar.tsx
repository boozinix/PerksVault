import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, ActivityIndicator, ScrollView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Calendar } from 'react-native-calendars';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, parseISO, addDays, differenceInDays } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { colors, spacing, radius, fontSerif, fontSans, getCategoryColors } from '@/lib/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

type Reminder = {
  id: string;
  remind_at: string;
  period_label: string | null;
  period_end: string;
  status: string;
  benefits: { title: string; value: number | null; frequency: string; category: string | null } | null;
  user_cards: { cards: { name: string; gradient_key: string } | null } | null;
};

type MarkedDates = Record<string, { dots: { key: string; color: string }[]; selected?: boolean; selectedColor?: string }>;

function dotColor(reminder: Reminder): string {
  if (reminder.status === 'used') return colors.success;
  if (reminder.status === 'snoozed') return colors.muted;
  const daysAway = differenceInDays(parseISO(reminder.remind_at), new Date());
  if (daysAway <= 0) return colors.urgent;
  if (daysAway <= 7) return colors.warn;
  return colors.gold;
}

function buildMarkedDates(reminders: Reminder[], selected: string | null): MarkedDates {
  const map: MarkedDates = {};
  for (const r of reminders) {
    const d = r.remind_at;
    if (!map[d]) map[d] = { dots: [] };
    if (map[d].dots.length < 3) {
      map[d].dots.push({ key: r.id, color: dotColor(r) });
    }
  }
  if (selected) {
    if (!map[selected]) map[selected] = { dots: [] };
    map[selected].selected = true;
    map[selected].selectedColor = colors.text;
  }
  return map;
}

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDesktop } = useBreakpoint();

  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  const loadReminders = useCallback(async (month: Date) => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) { setLoading(false); return; }

    const start = format(startOfMonth(subMonths(month, 1)), 'yyyy-MM-dd');
    const end = format(endOfMonth(addMonths(month, 1)), 'yyyy-MM-dd');

    const { data } = await supabase
      .from('reminders')
      .select(`id, remind_at, period_label, period_end, status, benefits(title, value, frequency, category), user_cards(cards(name, gradient_key))`)
      .eq('user_id', user.id)
      .gte('remind_at', start)
      .lte('remind_at', end)
      .order('remind_at', { ascending: true });

    setReminders((data ?? []) as unknown as Reminder[]);
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadReminders(currentMonth); }, [loadReminders, currentMonth]));

  const onMonthChange = (monthData: { dateString: string }) => {
    const newMonth = parseISO(monthData.dateString);
    setCurrentMonth(newMonth);
    loadReminders(newMonth);
  };

  const onDayPress = (day: { dateString: string }) => {
    setSelectedDate(prev => prev === day.dateString ? null : day.dateString);
  };

  const markUsed = async (r: Reminder) => {
    setActing(r.id);
    await supabase.from('reminders').update({ status: 'used', amount_used: r.benefits?.value ?? 0 }).eq('id', r.id);
    setReminders((prev) => prev.map((x) => x.id === r.id ? { ...x, status: 'used' } : x));
    setActing(null);
  };

  const snooze = async (r: Reminder) => {
    setActing(r.id);
    const snoozeDate = format(addDays(new Date(), 7), 'yyyy-MM-dd');
    await supabase.from('reminders').update({ status: 'snoozed', snoozed_until: snoozeDate }).eq('id', r.id);
    setReminders((prev) => prev.map((x) => x.id === r.id ? { ...x, status: 'snoozed' } : x));
    setActing(null);
  };

  const markedDates = useMemo(() => buildMarkedDates(reminders, selectedDate), [reminders, selectedDate]);
  const selectedReminders = selectedDate ? reminders.filter((r) => r.remind_at === selectedDate) : [];

  // Next 7 days reminders (for "Coming Up" in desktop panel)
  const upcomingReminders = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const in7 = format(addDays(new Date(), 7), 'yyyy-MM-dd');
    return reminders
      .filter((r) => r.remind_at > today && r.remind_at <= in7 && r.status === 'pending')
      .slice(0, 5);
  }, [reminders]);

  const calTheme = {
    backgroundColor: 'transparent',
    calendarBackground: 'transparent',
    textSectionTitleColor: colors.muted,
    selectedDayBackgroundColor: colors.text,
    selectedDayTextColor: '#fff',
    todayTextColor: colors.gold,
    todayBackgroundColor: colors.goldBg,
    dayTextColor: colors.text,
    textDisabledColor: colors.border,
    arrowColor: colors.text,
    monthTextColor: colors.text,
    textDayFontFamily: fontSans.regular,
    textMonthFontFamily: fontSerif.bold,
    textDayHeaderFontFamily: fontSans.medium,
    textDayFontWeight: '400' as const,
    textMonthFontWeight: '700' as const,
    textDayHeaderFontWeight: '500' as const,
    textDayFontSize: 14,
    textMonthFontSize: isDesktop ? 20 : 22,
    textDayHeaderFontSize: 11,
  };

  if (isDesktop) {
    return <DesktopCalendar
      loading={loading}
      reminders={reminders}
      currentMonth={currentMonth}
      selectedDate={selectedDate}
      selectedReminders={selectedReminders}
      upcomingReminders={upcomingReminders}
      markedDates={markedDates}
      calTheme={calTheme}
      acting={acting}
      onDayPress={onDayPress}
      onMonthChange={onMonthChange}
      onMarkUsed={markUsed}
      onSnooze={snooze}
      onDetail={(id) => router.push(`/benefit-detail/${id}` as any)}
    />;
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[0]}
    >
      {/* Header — sticky */}
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Your Monthly</Text>
        <Text style={styles.screenTitleItalic}>Cadence</Text>
      </View>

      {/* Calendar */}
      {loading && reminders.length === 0 ? (
        <View style={styles.center}><ActivityIndicator color={colors.gold} /></View>
      ) : (
        <Calendar
          current={format(currentMonth, 'yyyy-MM-dd')}
          markedDates={markedDates}
          markingType="multi-dot"
          onDayPress={onDayPress}
          onMonthChange={onMonthChange}
          theme={calTheme}
          style={styles.calendar}
          enableSwipeMonths
        />
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <LegendDot color={colors.urgent} label="Due soon" />
        <LegendDot color={colors.warn} label="Upcoming" />
        <LegendDot color={colors.gold} label="Future" />
        <LegendDot color={colors.success} label="Used" />
      </View>

      {/* Selected day panel — inline, no bottom sheet */}
      {selectedDate && (
        <View style={styles.dayPanel}>
          <View style={styles.dayPanelHeader}>
            <Text style={styles.dayPanelDate}>
              {format(parseISO(selectedDate), 'EEEE, MMMM d')}
            </Text>
            <Text style={styles.dayPanelCount}>
              {selectedReminders.length} reminder{selectedReminders.length !== 1 ? 's' : ''}
            </Text>
          </View>

          {selectedReminders.length === 0 ? (
            <View style={styles.emptyDay}>
              <Text style={styles.emptyDayText}>No reminders on this day</Text>
            </View>
          ) : (
            selectedReminders.map((r) => (
              <ReminderCard
                key={r.id}
                reminder={r}
                acting={acting === r.id}
                onMarkUsed={() => markUsed(r)}
                onSnooze={() => snooze(r)}
                onDetail={() => router.push(`/benefit-detail/${r.id}` as any)}
              />
            ))
          )}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Desktop Layout ────────────────────────────────────────────────────────────

function DesktopCalendar({
  loading, reminders, currentMonth, selectedDate, selectedReminders, upcomingReminders,
  markedDates, calTheme, acting,
  onDayPress, onMonthChange, onMarkUsed, onSnooze, onDetail,
}: {
  loading: boolean;
  reminders: Reminder[];
  currentMonth: Date;
  selectedDate: string | null;
  selectedReminders: Reminder[];
  upcomingReminders: Reminder[];
  markedDates: MarkedDates;
  calTheme: object;
  acting: string | null;
  onDayPress: (day: { dateString: string }) => void;
  onMonthChange: (monthData: { dateString: string }) => void;
  onMarkUsed: (r: Reminder) => void;
  onSnooze: (r: Reminder) => void;
  onDetail: (id: string) => void;
}) {
  return (
    <View style={desktop.wrapper}>
      {/* ── Left: calendar + legend + note ── */}
      <View style={desktop.left}>
        {/* Page heading */}
        <View style={desktop.pageHead}>
          <Text style={desktop.pageLabel}>YOUR CURATED SCHEDULE</Text>
          <Text style={desktop.pageTitle}>
            {format(currentMonth, 'MMMM yyyy')}
          </Text>
          <Text style={desktop.pageSubtitle}>
            Your benefits calendar — never leave value on the table.
          </Text>
        </View>

        {/* Legend */}
        <View style={desktop.legend}>
          <LegendDot color={colors.urgent} label="Due soon" />
          <LegendDot color={colors.warn} label="This week" />
          <LegendDot color={colors.gold} label="Future" />
          <LegendDot color={colors.success} label="Used" />
        </View>

        {/* Calendar */}
        {loading && reminders.length === 0 ? (
          <View style={styles.center}><ActivityIndicator color={colors.gold} /></View>
        ) : (
          <View style={desktop.calendarWrap}>
            <Calendar
              current={format(currentMonth, 'yyyy-MM-dd')}
              markedDates={markedDates}
              markingType="multi-dot"
              onDayPress={onDayPress}
              onMonthChange={onMonthChange}
              theme={calTheme}
              style={desktop.calendar}
              enableSwipeMonths
            />
          </View>
        )}

        {/* Curator note */}
        <View style={desktop.curatorNote}>
          <Text style={desktop.curatorNoteEyebrow}>THE CURATOR'S NOTE</Text>
          <Text style={desktop.curatorNoteText}>
            "The disciplined collector reviews their portfolio monthly. Select a date to inspect your scheduled benefits."
          </Text>
        </View>
      </View>

      {/* ── Right: sticky detail panel ── */}
      <View style={desktop.rightPanel}>
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          {/* Panel header */}
          <View style={desktop.panelHead}>
            <Text style={desktop.panelTitle}>DETAILS</Text>
            {selectedDate ? (
              <Text style={desktop.panelDate}>
                {format(parseISO(selectedDate), 'MMMM d, yyyy')}
              </Text>
            ) : (
              <Text style={desktop.panelHint}>Select a date</Text>
            )}
          </View>

          {/* Selected reminders */}
          {selectedDate && (
            <>
              {selectedReminders.length === 0 ? (
                <View style={desktop.emptyPanel}>
                  <Text style={desktop.emptyPanelText}>No reminders on this day</Text>
                </View>
              ) : (
                selectedReminders.map((r) => (
                  <ReminderCard
                    key={r.id}
                    reminder={r}
                    acting={acting === r.id}
                    onMarkUsed={() => onMarkUsed(r)}
                    onSnooze={() => onSnooze(r)}
                    onDetail={() => onDetail(r.id)}
                    compact
                  />
                ))
              )}
            </>
          )}

          {/* Coming up section */}
          {upcomingReminders.length > 0 && (
            <View style={desktop.comingUp}>
              <Text style={desktop.comingUpLabel}>COMING UP (7 DAYS)</Text>
              {upcomingReminders.map((r) => (
                <UpcomingRow key={r.id} reminder={r} onPress={() => onDetail(r.id)} />
              ))}
            </View>
          )}

          {/* Empty state — nothing selected, nothing upcoming */}
          {!selectedDate && upcomingReminders.length === 0 && (
            <View style={desktop.emptyPanel}>
              <Text style={desktop.emptyPanelText}>No upcoming reminders this week</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

function UpcomingRow({ reminder, onPress }: { reminder: Reminder; onPress: () => void }) {
  const b = reminder.benefits;
  const cat = getCategoryColors(b?.category ?? null);
  const daysAway = differenceInDays(parseISO(reminder.remind_at), new Date());
  return (
    <Pressable onPress={onPress} style={desktop.upcomingRow}>
      {b?.category && (
        <View style={[desktop.upcomingCat, { backgroundColor: cat.bg }]}>
          <Text style={[desktop.upcomingCatText, { color: cat.color }]}>{b.category}</Text>
        </View>
      )}
      <Text style={desktop.upcomingTitle} numberOfLines={1}>{b?.title ?? '—'}</Text>
      <Text style={desktop.upcomingDays}>
        {daysAway === 0 ? 'Today' : `${daysAway}d`}
      </Text>
    </Pressable>
  );
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function ReminderCard({ reminder, acting, onMarkUsed, onSnooze, onDetail, compact = false }: {
  reminder: Reminder; acting: boolean; compact?: boolean;
  onMarkUsed: () => void; onSnooze: () => void; onDetail: () => void;
}) {
  const isUsed = reminder.status === 'used';
  const isSnoozed = reminder.status === 'snoozed';
  const cardName = reminder.user_cards?.cards?.name ?? '';
  const b = reminder.benefits;
  const daysLeft = differenceInDays(parseISO(reminder.period_end), new Date());
  const accentColor = isUsed ? colors.success : isSnoozed ? colors.muted : daysLeft <= 7 ? colors.urgent : daysLeft <= 30 ? colors.warn : colors.border;
  const cat = getCategoryColors(b?.category ?? null);

  return (
    <Pressable onPress={onDetail} style={[styles.reminderCard, compact && styles.reminderCardCompact]}>
      <View style={[styles.reminderAccent, { backgroundColor: accentColor }]} />
      <View style={styles.reminderBody}>
        <View style={styles.reminderTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderCardLabel}>{cardName}</Text>
            <Text style={styles.reminderTitle}>{b?.title ?? '—'}</Text>
            {reminder.period_label && (
              <Text style={styles.reminderPeriod}>{reminder.period_label}</Text>
            )}
          </View>
          <View style={styles.reminderRight}>
            {b?.value != null && <Text style={styles.reminderValue}>${b.value}</Text>}
            {b?.category && (
              <View style={[styles.catPill, { backgroundColor: cat.bg }]}>
                <Text style={[styles.catPillText, { color: cat.color }]}>{b.category}</Text>
              </View>
            )}
          </View>
        </View>

        {!isUsed && !isSnoozed && (
          <View style={styles.reminderActions}>
            <Pressable
              onPress={(e) => { e.stopPropagation(); onMarkUsed(); }}
              disabled={acting}
              style={styles.markUsedBtn}
            >
              <Text style={styles.markUsedLabel}>{acting ? '…' : 'MARK AS USED'}</Text>
            </Pressable>
            <Pressable
              onPress={(e) => { e.stopPropagation(); onSnooze(); }}
              disabled={acting}
              style={styles.snoozeBtn}
            >
              <Text style={styles.snoozeBtnLabel}>{acting ? '…' : 'SNOOZE 7D'}</Text>
            </Pressable>
          </View>
        )}

        {(isUsed || isSnoozed) && (
          <View style={[styles.statusBadge, {
            backgroundColor: isUsed ? colors.successBg : colors.warnBg,
          }]}>
            <Text style={[styles.statusBadgeText, {
              color: isUsed ? colors.success : colors.warn,
            }]}>
              {isUsed ? 'USED' : 'SNOOZED'}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

// ─── Desktop styles ───────────────────────────────────────────────────────────

const desktop = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.bg,
    minHeight: '100%' as any,
  },
  left: {
    flex: 1,
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 48,
    paddingRight: 40,
  },
  pageHead: { marginBottom: 24 },
  pageLabel: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8,
  },
  pageTitle: {
    fontFamily: fontSerif.bold, fontSize: 34, color: colors.text, letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontFamily: fontSans.regular, fontSize: 14, color: colors.muted, marginTop: 4,
  },
  legend: {
    flexDirection: 'row', gap: 20, marginBottom: 20,
  },
  calendarWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  calendar: {
    paddingBottom: 8,
  },
  curatorNote: {
    marginTop: 28,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  curatorNoteEyebrow: {
    fontFamily: fontSans.medium, fontSize: 9, color: colors.muted,
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8,
  },
  curatorNoteText: {
    fontFamily: fontSerif.italic, fontSize: 15, color: colors.text,
    lineHeight: 23, maxWidth: 480,
  },

  // Right panel
  rightPanel: {
    width: 320,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    backgroundColor: '#FFFFFF',
    // @ts-ignore web
    position: 'sticky',
    top: 0,
    // @ts-ignore web
    height: '100vh',
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  panelHead: { marginBottom: 20 },
  panelTitle: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6,
  },
  panelDate: {
    fontFamily: fontSerif.bold, fontSize: 20, color: colors.text, letterSpacing: -0.3,
  },
  panelHint: {
    fontFamily: fontSerif.italic, fontSize: 16, color: colors.muted,
  },
  emptyPanel: {
    paddingVertical: 32, alignItems: 'center',
  },
  emptyPanelText: {
    fontFamily: fontSans.regular, fontSize: 13, color: colors.muted, textAlign: 'center',
  },
  comingUp: {
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  comingUpLabel: {
    fontFamily: fontSans.medium, fontSize: 9, color: colors.muted,
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12,
  },
  upcomingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  upcomingCat: {
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: radius.full,
  },
  upcomingCatText: { fontFamily: fontSans.medium, fontSize: 9 },
  upcomingTitle: {
    flex: 1, fontFamily: fontSans.regular, fontSize: 13, color: colors.text,
  },
  upcomingDays: {
    fontFamily: fontSans.medium, fontSize: 11, color: colors.gold,
  },
});

// ─── Mobile styles ────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.screen,
    paddingTop: 8,
    paddingBottom: 8,
  },
  screenTitle: {
    fontFamily: fontSerif.bold, fontSize: 28, color: colors.text, letterSpacing: -0.5,
  },
  screenTitleItalic: {
    fontFamily: fontSerif.italic, fontSize: 28, color: colors.text, letterSpacing: -0.5, marginBottom: 4,
  },
  center: { paddingVertical: 60, alignItems: 'center' },
  calendar: { borderBottomWidth: 1, borderBottomColor: colors.border },
  legend: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 14,
    paddingHorizontal: spacing.screen, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendLabel: { fontFamily: fontSans.regular, fontSize: 11, color: colors.muted },

  // Selected day panel
  dayPanel: { paddingHorizontal: spacing.screen, paddingTop: 20 },
  dayPanelHeader: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16,
  },
  dayPanelDate: {
    fontFamily: fontSerif.bold, fontSize: 20, color: colors.text, letterSpacing: -0.3,
  },
  dayPanelCount: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted },
  emptyDay: { paddingVertical: 24, alignItems: 'center' },
  emptyDayText: { fontFamily: fontSans.regular, fontSize: 14, color: colors.muted },

  // Reminder card
  reminderCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    overflow: 'hidden',
  },
  reminderCardCompact: {
    backgroundColor: '#F8F5F0',
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  reminderAccent: { width: 3 },
  reminderBody: { flex: 1, padding: 14 },
  reminderTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  reminderCardLabel: { fontFamily: fontSans.medium, fontSize: 11, color: colors.text, marginBottom: 3 },
  reminderTitle: { fontFamily: fontSerif.semiBold, fontSize: 15, color: colors.text, marginBottom: 2 },
  reminderPeriod: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted },
  reminderRight: { alignItems: 'flex-end', gap: 6, marginLeft: 8 },
  reminderValue: { fontFamily: fontSerif.bold, fontSize: 18, color: colors.gold },
  catPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  catPillText: { fontFamily: fontSans.medium, fontSize: 10 },
  reminderActions: { flexDirection: 'row', gap: 8 },
  markUsedBtn: {
    backgroundColor: colors.text, paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.sm,
  },
  markUsedLabel: { fontFamily: fontSans.medium, fontSize: 10, color: '#fff', letterSpacing: 0.6 },
  snoozeBtn: {
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  snoozeBtnLabel: { fontFamily: fontSans.medium, fontSize: 10, color: colors.muted, letterSpacing: 0.6 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  statusBadgeText: { fontFamily: fontSans.medium, fontSize: 10, letterSpacing: 0.5 },
});
