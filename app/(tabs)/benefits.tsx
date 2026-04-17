import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { format, parseISO, differenceInDays } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { colors, spacing, radius, fontSerif, fontSans, getCategoryColors } from '@/lib/theme';

type BenefitRow = {
  id: string;
  remind_at: string;
  period_label: string | null;
  period_end: string;
  status: string;
  benefits: {
    title: string;
    value: number | null;
    frequency: string;
    category: string | null;
    description: string | null;
  } | null;
  user_cards: { cards: { name: string; gradient_key: string } | null } | null;
};

function urgencyColor(daysLeft: number, status: string) {
  if (status === 'used') return colors.success;
  if (status === 'snoozed') return colors.muted;
  if (daysLeft <= 7) return colors.urgent;
  if (daysLeft <= 30) return colors.warn;
  return colors.border;
}

export default function BenefitsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [reminders, setReminders] = useState<BenefitRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'used' | 'all'>('pending');

  const loadData = useCallback(async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) { setLoading(false); return; }

    let query = supabase
      .from('reminders')
      .select(`
        id, remind_at, period_label, period_end, status,
        benefits(title, value, frequency, category, description),
        user_cards(cards(name, gradient_key))
      `)
      .eq('user_id', user.id)
      .order('remind_at', { ascending: true })
      .limit(100);

    if (filter !== 'all') query = query.eq('status', filter);

    const { data } = await query;
    setReminders((data ?? []) as unknown as BenefitRow[]);
    setLoading(false);
  }, [filter]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const filters: { key: typeof filter; label: string }[] = [
    { key: 'pending', label: 'Upcoming' },
    { key: 'used', label: 'Used' },
    { key: 'all', label: 'All' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Benefits</Text>
        <Text style={styles.subtitle}>Your full benefit schedule</Text>
      </View>

      {/* Filter pills */}
      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.filterPill, filter === f.key && styles.filterPillActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterLabel, filter === f.key && styles.filterLabelActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} />
        </View>
      ) : reminders.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No benefits found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {reminders.map((r) => {
            const daysLeft = differenceInDays(parseISO(r.period_end), new Date());
            const accentColor = urgencyColor(daysLeft, r.status);
            const cat = getCategoryColors(r.benefits?.category ?? null);
            const isUsed = r.status === 'used';

            return (
              <Pressable
                key={r.id}
                style={styles.row}
                onPress={() => router.push(`/benefit-detail/${r.id}` as any)}
              >
                <View style={[styles.leftBorder, { backgroundColor: accentColor }]} />
                <View style={styles.rowContent}>
                  <View style={styles.rowTop}>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      {r.user_cards?.cards?.name?.toUpperCase() ?? ''}
                    </Text>
                    {r.benefits?.category && (
                      <View style={[styles.catPill, { backgroundColor: cat.bg }]}>
                        <Text style={[styles.catPillText, { color: cat.color }]}>
                          {r.benefits.category}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.benefitName}>{r.benefits?.title ?? '—'}</Text>
                  <Text style={styles.periodText}>
                    {r.period_label ?? format(parseISO(r.remind_at), 'MMM d, yyyy')}
                  </Text>
                  <View style={styles.rowBottom}>
                    {r.benefits?.value != null && (
                      <Text style={styles.valueText}>${r.benefits.value}</Text>
                    )}
                    {!isUsed && daysLeft >= 0 && (
                      <View style={[styles.expiryBadge, {
                        backgroundColor: daysLeft <= 7 ? colors.urgentBg : colors.warnBg,
                      }]}>
                        <Text style={[styles.expiryText, {
                          color: daysLeft <= 7 ? colors.urgent : colors.warn,
                        }]}>
                          {daysLeft === 0 ? 'TODAY' : `${daysLeft}D LEFT`}
                        </Text>
                      </View>
                    )}
                    {isUsed && (
                      <View style={[styles.expiryBadge, { backgroundColor: colors.successBg }]}>
                        <Text style={[styles.expiryText, { color: colors.success }]}>USED</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.screen, paddingBottom: 16 },
  title: {
    fontFamily: fontSerif.bold,
    fontSize: 32,
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  subtitle: {
    fontFamily: fontSans.regular,
    fontSize: 13,
    color: colors.muted,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.screen,
    paddingBottom: 16,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterPillActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  filterLabel: {
    fontFamily: fontSans.medium,
    fontSize: 12,
    color: colors.muted,
  },
  filterLabelActive: { color: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontFamily: fontSans.regular, fontSize: 14, color: colors.muted },
  scroll: { paddingHorizontal: spacing.screen },
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    overflow: 'hidden',
  },
  leftBorder: { width: 3 },
  rowContent: { flex: 1, padding: 14 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  cardLabel: {
    fontFamily: fontSans.medium,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 0.6,
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  catPillText: { fontFamily: fontSans.medium, fontSize: 10, fontWeight: '500' },
  benefitName: {
    fontFamily: fontSerif.semiBold,
    fontSize: 15,
    color: colors.text,
    marginBottom: 2,
  },
  periodText: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted, marginBottom: 8 },
  rowBottom: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  valueText: {
    fontFamily: fontSerif.bold,
    fontSize: 16,
    color: colors.gold,
  },
  expiryBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  expiryText: { fontFamily: fontSans.medium, fontSize: 10, letterSpacing: 0.5 },
});
