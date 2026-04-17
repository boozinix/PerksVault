import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ChevronRight, Bell } from 'lucide-react-native';
import { format, parseISO, differenceInDays } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { GradientCardSurface } from '@/components/GradientCardSurface';
import { colors, spacing, radius, fontSerif, fontSans, getCategoryColors } from '@/lib/theme';
import { frequencyLabel } from '@/utils/formatters';

type ReminderRow = {
  id: string;
  period_label: string | null;
  period_end: string;
  remind_at: string;
  status: string;
  amount_used: number;
  benefits: {
    id: string;
    title: string;
    description: string | null;
    value: number | null;
    frequency: string;
    category: string | null;
  } | null;
};

type CardInfo = {
  last_four: string | null;
  application_date: string;
  cards: { name: string; issuer: string; annual_fee: number | null; gradient_key: string } | null;
};

const FREQ_ORDER = ['monthly', 'quarterly', 'semi-annual', 'annual', 'multi-year'];

export default function CardDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { userCardId } = useLocalSearchParams<{ userCardId: string }>();

  const [info, setInfo] = useState<CardInfo | null>(null);
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [cardRes, remRes] = await Promise.all([
      supabase
        .from('user_cards')
        .select('last_four, application_date, cards(name, issuer, annual_fee, gradient_key)')
        .eq('id', userCardId)
        .single(),
      supabase
        .from('reminders')
        .select('id, period_label, period_end, remind_at, status, amount_used, benefits(id, title, description, value, frequency, category)')
        .eq('user_card_id', userCardId)
        .order('remind_at', { ascending: true }),
    ]);

    if (cardRes.data) setInfo(cardRes.data as unknown as CardInfo);
    if (remRes.data) setReminders(remRes.data as unknown as ReminderRow[]);
    setLoading(false);
  }, [userCardId]);

  useEffect(() => { loadData(); }, [loadData]);

  const grouped: Record<string, ReminderRow[]> = {};
  for (const r of reminders) {
    const freq = r.benefits?.frequency ?? 'annual';
    if (!grouped[freq]) grouped[freq] = [];
    grouped[freq].push(r);
  }

  const card = info?.cards;

  if (loading) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.muted} strokeWidth={1.75} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{card?.name ?? 'Card Detail'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Gradient banner */}
        <GradientCardSurface gradientKey={card?.gradient_key ?? 'default'} style={styles.banner}>
          <View>
            <Text style={styles.bannerName}>{card?.name ?? '—'}</Text>
            <Text style={styles.bannerIssuer}>{card?.issuer}</Text>
          </View>
          <View style={styles.bannerMeta}>
            {info?.last_four && <Text style={styles.bannerMetaText}>•••• {info.last_four}</Text>}
            {info?.application_date && (
              <Text style={styles.bannerMetaText}>
                Member since {format(parseISO(info.application_date), 'MMM yyyy')}
              </Text>
            )}
            {card?.annual_fee != null && (
              <Text style={styles.bannerMetaText}>${card.annual_fee}/yr</Text>
            )}
          </View>
        </GradientCardSurface>

        {/* Manage alerts */}
        <Pressable
          style={styles.alertsBtn}
          onPress={() => router.push(`/card-benefits/${userCardId}` as any)}
        >
          <Bell size={15} color={colors.gold} strokeWidth={1.75} />
          <Text style={styles.alertsBtnText}>Manage benefit alerts</Text>
          <ChevronRight size={14} color={colors.muted} strokeWidth={1.75} />
        </Pressable>

        {/* Reminders grouped by frequency */}
        {reminders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No reminders generated yet.</Text>
          </View>
        ) : (
          FREQ_ORDER.filter((f) => grouped[f]).map((freq) => (
            <View key={freq} style={styles.freqGroup}>
              <Text style={styles.freqLabel}>{frequencyLabel(freq).toUpperCase()}</Text>
              {grouped[freq].map((r) => {
                const daysLeft = differenceInDays(parseISO(r.period_end), new Date());
                const isUsed = r.status === 'used';
                const isSnoozed = r.status === 'snoozed';
                const accentColor = isUsed ? colors.success : isSnoozed ? colors.warn : daysLeft <= 7 ? colors.urgent : daysLeft <= 30 ? colors.warn : colors.border;
                const cat = getCategoryColors(r.benefits?.category ?? null);

                return (
                  <Pressable
                    key={r.id}
                    onPress={() => router.push(`/benefit-detail/${r.id}` as any)}
                    style={styles.reminderCard}
                  >
                    <View style={[styles.reminderAccent, { backgroundColor: accentColor }]} />
                    <View style={styles.reminderContent}>
                      <View style={styles.reminderTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.benefitTitle}>{r.benefits?.title ?? '—'}</Text>
                          {r.period_label && (
                            <Text style={styles.periodLabel}>{r.period_label}</Text>
                          )}
                        </View>
                        <View style={styles.reminderRight}>
                          {r.benefits?.value != null && (
                            <Text style={styles.value}>${r.benefits.value}</Text>
                          )}
                          {(isUsed || isSnoozed) ? (
                            <View style={[styles.statusBadge, {
                              backgroundColor: isUsed ? colors.successBg : colors.warnBg,
                            }]}>
                              <Text style={[styles.statusText, {
                                color: isUsed ? colors.success : colors.warn,
                              }]}>
                                {r.status.toUpperCase()}
                              </Text>
                            </View>
                          ) : daysLeft >= 0 ? (
                            <Text style={styles.daysText}>{daysLeft}d left</Text>
                          ) : null}
                        </View>
                      </View>
                    </View>
                    <ChevronRight size={14} color={colors.border} strokeWidth={1.75} style={{ alignSelf: 'center', marginRight: 12 }} />
                  </Pressable>
                );
              })}
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.screen, paddingVertical: 16,
  },
  backBtn: { padding: 4, marginRight: 12 },
  headerTitle: { flex: 1, fontFamily: fontSerif.semiBold, fontSize: 18, color: colors.text },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: 60 },
  banner: { marginBottom: 28, maxWidth: 420, width: '100%', alignSelf: 'center', aspectRatio: 1.586, paddingVertical: 24, paddingHorizontal: 20, justifyContent: 'space-between' },
  bannerName: { fontFamily: fontSerif.bold, fontSize: 22, color: '#fff', letterSpacing: -0.3, marginBottom: 4 },
  bannerIssuer: { fontFamily: fontSans.regular, fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 20 },
  bannerMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  bannerMetaText: { fontFamily: fontSans.regular, fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  freqGroup: { marginBottom: 24 },
  freqLabel: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 0.8, marginBottom: 10,
  },
  reminderCard: {
    flexDirection: 'row', alignItems: 'stretch',
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: 8, overflow: 'hidden',
  },
  reminderAccent: { width: 3 },
  reminderContent: { flex: 1, padding: 14 },
  reminderTop: { flexDirection: 'row', alignItems: 'center' },
  benefitTitle: { fontFamily: fontSerif.semiBold, fontSize: 14, color: colors.text, marginBottom: 3 },
  periodLabel: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted },
  reminderRight: { alignItems: 'flex-end', gap: 5, marginLeft: 8 },
  value: { fontFamily: fontSerif.bold, fontSize: 15, color: colors.gold },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  statusText: { fontFamily: fontSans.medium, fontSize: 10, letterSpacing: 0.4 },
  daysText: { fontFamily: fontSans.regular, fontSize: 11, color: colors.muted },
  alertsBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 14, marginBottom: 24,
  },
  alertsBtnText: { flex: 1, fontFamily: fontSans.medium, fontSize: 14, color: colors.text },
  emptyCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: 24, alignItems: 'center',
  },
  emptyText: { fontFamily: fontSans.regular, fontSize: 14, color: colors.muted },
});
