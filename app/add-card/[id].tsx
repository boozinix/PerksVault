import React, { createElement, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable,
  TextInput, ActivityIndicator, Alert, Platform, Modal, Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check, CalendarDays, ChevronDown, ChevronUp } from 'lucide-react-native';
import { format } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '@/lib/supabase';
import { GradientCardSurface } from '@/components/GradientCardSurface';
import { colors, spacing, radius, fontSerif, fontSans, getCategoryColors } from '@/lib/theme';
import { generateInstances } from '@/utils/generateInstances';
import { frequencyLabel } from '@/utils/formatters';

type CardData = {
  id: string;
  name: string;
  issuer: string;
  network: string | null;
  annual_fee: number | null;
  gradient_key: string;
};

type BenefitData = {
  id: string;
  title: string;
  description: string | null;
  value: number | null;
  frequency: string;
  category: string | null;
  sort_order: number;
  reminder_default_days: number | null;
};

type BenefitPref = { enabled: boolean; reminderDays: number };

const FREQ_ORDER = ['monthly', 'quarterly', 'semi-annual', 'annual', 'multi-year'];

function defaultReminderDays(frequency: string, override: number | null): number {
  if (override != null) return override;
  return { monthly: 3, quarterly: 7, 'semi-annual': 14, annual: 30, 'multi-year': 60 }[frequency] ?? 7;
}

function reminderOptions(frequency: string): number[] {
  switch (frequency) {
    case 'monthly':     return [1, 3, 5, 7, 14];
    case 'quarterly':   return [3, 7, 14, 21, 30];
    case 'semi-annual': return [7, 14, 30, 45, 60];
    case 'annual':      return [7, 14, 30, 60, 90];
    case 'multi-year':  return [14, 30, 60, 90, 180];
    default:            return [3, 7, 14, 30];
  }
}

function groupBenefits(benefits: BenefitData[]): Record<string, BenefitData[]> {
  const groups: Record<string, BenefitData[]> = {};
  for (const b of benefits) {
    if (!groups[b.frequency]) groups[b.frequency] = [];
    groups[b.frequency].push(b);
  }
  return groups;
}

export default function CardPreviewScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [card, setCard] = useState<CardData | null>(null);
  const [benefits, setBenefits] = useState<BenefitData[]>([]);
  const [benefitPrefs, setBenefitPrefs] = useState<Record<string, BenefitPref>>({});
  const [expandedBenefit, setExpandedBenefit] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastFour, setLastFour] = useState('');
  const [appDate, setAppDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from('cards').select('*').eq('id', id).single(),
      supabase
        .from('benefits')
        .select('id, title, description, value, frequency, category, sort_order, reminder_default_days')
        .eq('card_id', id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ]).then(([cardRes, benefitsRes]) => {
      if (cardRes.data) setCard(cardRes.data as CardData);
      const b = (benefitsRes.data ?? []) as BenefitData[];
      setBenefits(b);
      // Init all benefits as enabled with their default reminder days
      const initPrefs: Record<string, BenefitPref> = {};
      for (const benefit of b) {
        initPrefs[benefit.id] = {
          enabled: true,
          reminderDays: defaultReminderDays(benefit.frequency, benefit.reminder_default_days),
        };
      }
      setBenefitPrefs(initPrefs);
      setLoading(false);
    });
  }, [id]);

  const totalValue = benefits.reduce((sum, b) => {
    if (!benefitPrefs[b.id]?.enabled) return sum;
    const mult = { monthly: 12, quarterly: 4, 'semi-annual': 2, annual: 1, 'multi-year': 1 }[b.frequency] ?? 1;
    return sum + (b.value ?? 0) * mult;
  }, 0);

  const toggleBenefit = (benefitId: string) => {
    setBenefitPrefs(prev => ({
      ...prev,
      [benefitId]: { ...prev[benefitId], enabled: !prev[benefitId].enabled },
    }));
  };

  const setReminderDays = (benefitId: string, days: number) => {
    setBenefitPrefs(prev => ({
      ...prev,
      [benefitId]: { ...prev[benefitId], reminderDays: days },
    }));
    setExpandedBenefit(null);
  };

  const handleSave = async () => {
    if (!card) return;
    const appDateStr = format(appDate, 'yyyy-MM-dd');
    setSaving(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user ?? null;
      if (!user) {
        setSaving(false);
        Alert.alert('Not signed in', 'Please sign in to add cards.');
        return;
      }

      const { data: existing } = await supabase
        .from('user_cards').select('id')
        .eq('user_id', user.id).eq('card_id', card.id).maybeSingle();

      if (existing) {
        setSaving(false);
        Alert.alert('Already added', 'You already have this card in your wallet.');
        return;
      }

      const { data: newCard, error: cardError } = await supabase
        .from('user_cards')
        .insert({ user_id: user.id, card_id: card.id, last_four: lastFour.trim() || null, application_date: appDateStr })
        .select().single();

      if (cardError || !newCard) {
        setSaving(false);
        Alert.alert('Error', cardError?.message ?? 'Failed to save card.');
        return;
      }

      // Generate reminder instances, respecting enabled/disabled toggles and custom reminder days
      const { error: genError } = await generateInstances(newCard.id, user.id, card.id, appDateStr, benefitPrefs);
      if (genError) {
        // Card was saved — just warn, don't block
        console.warn('generateInstances error:', genError);
      }

      setSaving(false);
      setSaved(true);
      setTimeout(() => { router.replace('/'); }, 1000);
    } catch (err: any) {
      setSaving(false);
      Alert.alert('Error', err?.message ?? 'Something went wrong. Please try again.');
    }
  };

  if (loading || !card) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  const grouped = groupBenefits(benefits);
  const enabledCount = Object.values(benefitPrefs).filter(p => p.enabled).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.muted} strokeWidth={1.75} />
        </Pressable>
        <Text style={styles.headerEyebrow}>PREVIEW & SECURE</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Card banner */}
        <GradientCardSurface gradientKey={card.gradient_key} style={styles.banner}>
          <View>
            <Text style={styles.bannerName}>{card.name}</Text>
            <Text style={styles.bannerIssuer}>{card.issuer}</Text>
          </View>
          {totalValue > 0 && (
            <View style={styles.valueBadge}>
              <Text style={styles.valueBadgeText}>${Math.round(totalValue)}/yr tracked</Text>
            </View>
          )}
        </GradientCardSurface>

        {/* Card details */}
        <View style={styles.inputCard}>
          <Text style={styles.inputCardLabel}>CARD DETAILS</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>Last 4 digits</Text>
            <TextInput
              style={styles.input}
              value={lastFour}
              onChangeText={(t) => setLastFour(t.replace(/\D/g, '').slice(0, 4))}
              placeholder="optional"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              maxLength={4}
            />
          </View>

          {/* Date field */}
          <View style={[styles.inputWrap, styles.inputWrapBorder]}>
            <Text style={styles.inputLabel}>Account open date</Text>
            {Platform.OS === 'web' ? (
              // Web: native HTML date input, always visible, no show/hide
              createElement('input', {
                type: 'date',
                value: format(appDate, 'yyyy-MM-dd'),
                max: format(new Date(), 'yyyy-MM-dd'),
                onChange: (e: any) => {
                  const d = new Date(e.target.value + 'T12:00:00');
                  if (!isNaN(d.getTime())) setAppDate(d);
                },
                style: {
                  fontFamily: 'Inter_400Regular, system-ui, sans-serif',
                  fontSize: 15,
                  color: '#1C1917',
                  border: 'none',
                  outline: 'none',
                  padding: 0,
                  backgroundColor: 'transparent',
                  width: '100%',
                  cursor: 'pointer',
                },
              })
            ) : (
              <Pressable onPress={() => setShowDatePicker(true)} style={styles.dateRow}>
                <Text style={styles.dateValue}>{format(appDate, 'MMMM d, yyyy')}</Text>
                <CalendarDays size={16} color={colors.muted} strokeWidth={1.75} />
              </Pressable>
            )}
          </View>

          <Text style={styles.inputHint}>
            Sets your card anniversary — annual and multi-year benefits calculate from this date
          </Text>
        </View>

        {/* Native date pickers */}
        {Platform.OS !== 'web' && showDatePicker && (
          Platform.OS === 'ios' ? (
            <Modal transparent animationType="slide">
              <View style={styles.pickerOverlay}>
                <View style={styles.pickerSheet}>
                  <View style={styles.pickerHeader}>
                    <Text style={styles.pickerTitle}>Account Open Date</Text>
                    <Pressable onPress={() => setShowDatePicker(false)} style={styles.pickerDone}>
                      <Text style={styles.pickerDoneLabel}>Done</Text>
                    </Pressable>
                  </View>
                  <DateTimePicker
                    value={appDate}
                    mode="date"
                    display="spinner"
                    maximumDate={new Date()}
                    onChange={(_, date) => { if (date) setAppDate(date); }}
                    style={{ width: '100%' }}
                  />
                </View>
              </View>
            </Modal>
          ) : (
            <DateTimePicker
              value={appDate}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(_, date) => { setShowDatePicker(false); if (date) setAppDate(date); }}
            />
          )
        )}

        {/* Benefits — with toggles and reminder days */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>
            {benefits.length} benefit{benefits.length !== 1 ? 's' : ''} included
          </Text>
          <Text style={styles.sectionSub}>{enabledCount} alerts enabled</Text>
        </View>

        {FREQ_ORDER.filter((f) => grouped[f]).map((freq) => (
          <View key={freq} style={styles.freqGroup}>
            <Text style={styles.freqLabel}>{frequencyLabel(freq).toUpperCase()}</Text>
            {grouped[freq].map((b) => {
              const cat = getCategoryColors(b.category);
              const pref = benefitPrefs[b.id] ?? { enabled: true, reminderDays: 7 };
              const isExpanded = expandedBenefit === b.id;

              return (
                <View key={b.id} style={[styles.benefitCard, !pref.enabled && styles.benefitCardOff]}>
                  {/* Top row: info + toggle */}
                  <View style={styles.benefitTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.benefitTitle, !pref.enabled && styles.textMuted]}>
                        {b.title}
                      </Text>
                      <View style={styles.benefitMeta}>
                        {b.category && (
                          <View style={[styles.catPill, { backgroundColor: cat.bg }]}>
                            <Text style={[styles.catPillText, { color: cat.color }]}>{b.category}</Text>
                          </View>
                        )}
                        {b.value != null && (
                          <Text style={[styles.benefitValue, !pref.enabled && styles.textMuted]}>
                            ${b.value}
                          </Text>
                        )}
                      </View>
                    </View>
                    <Switch
                      value={pref.enabled}
                      onValueChange={() => toggleBenefit(b.id)}
                      trackColor={{ false: colors.border, true: '#D97706' }}
                      thumbColor={pref.enabled ? colors.gold : colors.muted}
                    />
                  </View>

                  {/* Reminder days row — only when enabled */}
                  {pref.enabled && (
                    <>
                      <Pressable
                        style={styles.reminderRow}
                        onPress={() => setExpandedBenefit(isExpanded ? null : b.id)}
                      >
                        <Text style={styles.reminderRowLabel}>Alert me</Text>
                        <Text style={styles.reminderRowValue}>{pref.reminderDays} days before expiry</Text>
                        {isExpanded
                          ? <ChevronUp size={13} color={colors.muted} strokeWidth={1.75} />
                          : <ChevronDown size={13} color={colors.muted} strokeWidth={1.75} />
                        }
                      </Pressable>

                      {isExpanded && (
                        <View style={styles.daysGrid}>
                          {reminderOptions(b.frequency).map(opt => (
                            <Pressable
                              key={opt}
                              style={[styles.dayChip, opt === pref.reminderDays && styles.dayChipActive]}
                              onPress={() => setReminderDays(b.id, opt)}
                            >
                              <Text style={[styles.dayChipText, opt === pref.reminderDays && styles.dayChipTextActive]}>
                                {opt}d
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </>
                  )}
                </View>
              );
            })}
          </View>
        ))}

        {/* CTA */}
        <View style={styles.ctaWrap}>
          {saved ? (
            <View style={styles.savedState}>
              <Check size={18} color={colors.success} strokeWidth={2.5} />
              <Text style={styles.savedLabel}>Secured to your wallet</Text>
            </View>
          ) : (
            <Pressable
              style={[styles.ctaBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.ctaBtnLabel}>
                {saving ? 'SECURING…' : 'SECURE TO WALLET'}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={{ height: 48 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.screen, paddingVertical: 16, gap: 12,
  },
  backBtn: { padding: 4 },
  headerEyebrow: { fontFamily: fontSans.medium, fontSize: 10, color: colors.muted, letterSpacing: 0.8 },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: 40 },
  banner: {
    marginBottom: 24, maxWidth: 420, width: '100%', alignSelf: 'center',
    aspectRatio: 1.586, paddingVertical: 24, paddingHorizontal: 20, justifyContent: 'space-between',
  },
  bannerName: { fontFamily: fontSerif.bold, fontSize: 22, color: '#fff', letterSpacing: -0.3, marginBottom: 4 },
  bannerIssuer: { fontFamily: fontSans.regular, fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  valueBadge: {
    alignSelf: 'flex-start', backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full,
  },
  valueBadgeText: { fontFamily: fontSans.medium, fontSize: 11, color: '#fff' },

  // Card details form
  inputCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: 24, overflow: 'hidden',
  },
  inputCardLabel: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 0.8, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4,
  },
  inputWrap: { paddingHorizontal: 16, paddingVertical: 12 },
  inputWrapBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  inputLabel: { fontFamily: fontSans.medium, fontSize: 11, color: colors.muted, marginBottom: 8 },
  input: { fontFamily: fontSans.regular, fontSize: 15, color: colors.text, paddingVertical: 2 },
  inputHint: {
    fontFamily: fontSans.regular, fontSize: 11, color: colors.muted,
    paddingHorizontal: 16, paddingBottom: 14, lineHeight: 16,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateValue: { fontFamily: fontSans.regular, fontSize: 15, color: colors.text },

  // Date picker modal (iOS)
  pickerOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  pickerSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 40,
  },
  pickerHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  pickerTitle: { fontFamily: fontSerif.bold, fontSize: 17, color: colors.text },
  pickerDone: { paddingVertical: 4, paddingHorizontal: 8 },
  pickerDoneLabel: { fontFamily: fontSans.medium, fontSize: 15, color: colors.gold },

  // Benefits section
  sectionHeader: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12,
  },
  sectionLabel: { fontFamily: fontSans.medium, fontSize: 10, color: colors.muted, letterSpacing: 0.8 },
  sectionSub: { fontFamily: fontSans.regular, fontSize: 11, color: colors.gold },
  freqGroup: { marginBottom: 20 },
  freqLabel: { fontFamily: fontSans.medium, fontSize: 10, color: colors.muted, letterSpacing: 0.8, marginBottom: 8 },

  // Benefit card
  benefitCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: 8, overflow: 'hidden',
  },
  benefitCardOff: { opacity: 0.5 },
  benefitTop: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 14, gap: 12,
  },
  benefitTitle: { fontFamily: fontSerif.semiBold, fontSize: 14, color: colors.text, marginBottom: 6 },
  benefitMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  catPillText: { fontFamily: fontSans.medium, fontSize: 10 },
  benefitValue: { fontFamily: fontSerif.bold, fontSize: 14, color: colors.gold },
  textMuted: { color: colors.muted },

  // Reminder row
  reminderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  reminderRowLabel: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted, flex: 1 },
  reminderRowValue: { fontFamily: fontSans.medium, fontSize: 12, color: colors.text },
  daysGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: 14, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  dayChip: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dayChipActive: { backgroundColor: colors.text, borderColor: colors.text },
  dayChipText: { fontFamily: fontSans.medium, fontSize: 12, color: colors.muted },
  dayChipTextActive: { color: '#fff' },

  // CTA
  ctaWrap: { marginTop: 8 },
  ctaBtn: { backgroundColor: colors.text, paddingVertical: 17, borderRadius: radius.sm, alignItems: 'center' },
  ctaBtnLabel: { fontFamily: fontSans.medium, fontSize: 12, color: '#fff', letterSpacing: 1 },
  savedState: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 17, backgroundColor: colors.successBg,
    borderRadius: radius.sm, borderWidth: 1, borderColor: '#BBF7D0',
  },
  savedLabel: { fontFamily: fontSans.medium, fontSize: 13, color: colors.success },
});
