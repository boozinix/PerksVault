import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, ChevronRight } from 'lucide-react-native';
import { addDays, format, differenceInDays, parseISO } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { GradientCardSurface } from '@/components/GradientCardSurface';
import { WealthRing } from '@/components/WealthRing';
import { CuratorInsightCard } from '@/components/CuratorInsightCard';
import { colors, spacing, radius, fontSerif, fontSans, getCategoryColors } from '@/lib/theme';
import { getGreeting } from '@/utils/formatters';
import { useBreakpoint } from '@/hooks/useBreakpoint';

type UserCard = {
  id: string;
  card_id: string;
  last_four: string | null;
  application_date: string;
  cards: { name: string; issuer: string; annual_fee: number | null; gradient_key: string } | null;
};

type ExpiringReminder = {
  id: string;
  remind_at: string;
  period_label: string | null;
  period_end: string;
  benefits: { title: string; value: number | null; category: string | null } | null;
  user_cards: { cards: { name: string; gradient_key: string } | null } | null;
};

function annualMultiplier(freq: string): number {
  return { monthly: 12, quarterly: 4, 'semi-annual': 2, annual: 1, 'multi-year': 1 }[freq] ?? 1;
}

function nameFromEmail(email: string): string {
  const prefix = email.split('@')[0];
  const first = prefix.split(/[._-]/)[0];
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDesktop } = useBreakpoint();

  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [userCards, setUserCards] = useState<UserCard[]>([]);
  const [expiring, setExpiring] = useState<ExpiringReminder[]>([]);
  const [totalValue, setTotalValue] = useState(0);
  const [categoryTotals, setCategoryTotals] = useState<Record<string, number>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) { setLoading(false); return; }

    setUserName(nameFromEmail(user.email ?? ''));

    const { data: cards } = await supabase
      .from('user_cards')
      .select('id, card_id, last_four, application_date, cards(name, issuer, annual_fee, gradient_key)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    const myCards = (cards ?? []) as unknown as UserCard[];
    setUserCards(myCards);

    if (myCards.length > 0) {
      const cardIds = myCards.map((c) => c.card_id);
      const { data: benefits } = await supabase
        .from('benefits')
        .select('value, frequency, category')
        .in('card_id', cardIds)
        .eq('is_active', true);

      const catMap: Record<string, number> = {};
      const total = (benefits ?? []).reduce((sum, b) => {
        const annualVal = (b.value ?? 0) * annualMultiplier(b.frequency);
        const cat = (b.category ?? 'other').toLowerCase();
        catMap[cat] = (catMap[cat] ?? 0) + annualVal;
        return sum + annualVal;
      }, 0);
      setTotalValue(Math.round(total));
      setCategoryTotals(catMap);
    }

    const today = format(new Date(), 'yyyy-MM-dd');
    const in30 = format(addDays(new Date(), 30), 'yyyy-MM-dd');
    const { data: rem } = await supabase
      .from('reminders')
      .select(`id, remind_at, period_label, period_end, benefit_id, benefits(title, value, category), user_cards(cards(name, gradient_key))`)
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .gte('remind_at', today)
      .lte('remind_at', in30)
      .order('remind_at', { ascending: true })
      .limit(40);

    const seen = new Set<string>();
    const deduped = (rem ?? []).filter((r: any) => {
      const key = r.benefits?.title ?? r.benefit_id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 6);

    setExpiring(deduped as unknown as ExpiringReminder[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const ringSegments = [
    { label: 'Travel',        value: Math.round(categoryTotals['travel'] ?? 0),        color: colors.category.travel },
    { label: 'Dining',        value: Math.round(categoryTotals['dining'] ?? 0),        color: colors.category.dining },
    { label: 'Entertainment', value: Math.round(categoryTotals['entertainment'] ?? 0), color: colors.category.entertainment },
    { label: 'Fitness',       value: Math.round((categoryTotals['fitness'] ?? 0) + (categoryTotals['wellness'] ?? 0)), color: colors.category.fitness },
    { label: 'Hotel',         value: Math.round(categoryTotals['hotel'] ?? 0),         color: colors.category.hotel },
    { label: 'Shopping',      value: Math.round((categoryTotals['shopping'] ?? 0) + (categoryTotals['retail'] ?? 0)), color: colors.category.shopping },
    { label: 'Other',         value: Math.round(categoryTotals['other'] ?? 0),         color: colors.muted },
  ];

  const isEmpty = !loading && userCards.length === 0;

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top + 40 }]}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  if (isEmpty) {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingTop: isDesktop ? 40 : insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <EmptyState onAdd={() => router.push('/add-card' as any)} />
      </ScrollView>
    );
  }

  // ─── DESKTOP LAYOUT ───
  if (isDesktop) {
    return (
      <View style={styles.desktopContainer}>
        {/* Page header */}
        <View style={styles.desktopHeader}>
          <View>
            <Text style={styles.desktopEyebrow}>MEMBER DASHBOARD · {getGreeting()}, {userName}</Text>
            <Text style={styles.desktopHero}>A legacy of{'\n'}refined{'\n'}accumulation.</Text>
            {expiring.length > 0 && (
              <Text style={styles.desktopHeroSub}>
                {expiring.length} benefit{expiring.length !== 1 ? 's' : ''} expiring soon
              </Text>
            )}
          </View>
          <Pressable
            onPress={() => router.push('/add-card' as any)}
            style={styles.addBtn}
          >
            <Plus size={14} color="#fff" strokeWidth={2.5} />
            <Text style={styles.addLabel}>ADD TO VAULT</Text>
          </Pressable>
        </View>

        {/* 3-column bento */}
        <View style={styles.bento}>
          {/* Col 1: Portfolio health */}
          <View style={[styles.bentoCard, styles.bentoCol1]}>
            <Text style={styles.bentoTitle}>PORTFOLIO HEALTH</Text>
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              <WealthRing total={totalValue} size={180} segments={ringSegments} />
            </View>
            <View style={styles.statsRow}>
              <StatCell label="Cards" value={String(userCards.length)} />
              <StatCell label="Annual" value={`$${totalValue.toLocaleString()}`} />
            </View>
            <View style={styles.quoteBlock}>
              <View style={styles.quoteLine} />
              <Text style={styles.quoteText}>
                "True wealth is the ability to move through the world with grace."
              </Text>
            </View>
          </View>

          {/* Col 2: Expiring soon */}
          <View style={[styles.bentoCard, styles.bentoCol2]}>
            <View style={styles.bentoTitleRow}>
              <Text style={styles.bentoTitle}>EXPIRING SOON</Text>
              <Pressable onPress={() => router.push('/(tabs)/benefits' as any)}>
                <Text style={styles.viewAll}>View all</Text>
              </Pressable>
            </View>
            {expiring.length === 0 ? (
              <View style={styles.bentoEmpty}>
                <Text style={styles.bentoEmptyText}>No benefits expiring in the next 30 days</Text>
              </View>
            ) : (
              expiring.map((r) => (
                <ExpiringRow
                  key={r.id}
                  reminder={r}
                  onPress={() => router.push(`/benefit-detail/${r.id}` as any)}
                />
              ))
            )}
          </View>

          {/* Col 3: Curator insight */}
          <View style={styles.bentoCol3}>
            <CuratorInsightCard
              heading="The discipline of redemption: act before the window closes."
              body="Across all tracked portfolios, 34% of annual credits go unredeemed. Your next expiry is approaching — review your benefits and execute."
              ctaLabel="EXECUTE STRATEGY"
              onCta={() => router.push('/(tabs)/benefits' as any)}
            />
          </View>
        </View>

        {/* Wallet grid */}
        <View style={styles.walletSection}>
          <Text style={styles.sectionLabel}>MY WALLET</Text>
          <View style={styles.walletGrid}>
            {userCards.map(uc => (
              <Pressable
                key={uc.id}
                onPress={() => router.push(`/card-detail/${uc.id}` as any)}
                style={styles.walletGridItem}
              >
                <GradientCardSurface
                  gradientKey={uc.cards?.gradient_key ?? 'default'}
                  style={styles.walletCard}
                >
                  <View>
                    <Text style={styles.walletCardName}>{uc.cards?.name ?? '—'}</Text>
                    <Text style={styles.walletCardIssuer}>{uc.cards?.issuer}</Text>
                  </View>
                  <View style={styles.walletCardBottom}>
                    <Text style={styles.walletLastFour}>
                      {uc.last_four ? `•••• ${uc.last_four}` : ''}
                    </Text>
                    {uc.cards?.annual_fee != null && (
                      <Text style={styles.walletAnnualFee}>${uc.cards.annual_fee}/yr</Text>
                    )}
                  </View>
                </GradientCardSurface>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    );
  }

  // ─── MOBILE LAYOUT ───
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>MEMBER DASHBOARD</Text>
          <Text style={styles.name}>
            {getGreeting()},{'\n'}{userName || 'there'}
          </Text>
          {expiring.length > 0 && (
            <Text style={styles.heroSubMobile}>
              {expiring.length} benefit{expiring.length !== 1 ? 's' : ''} expiring soon
            </Text>
          )}
        </View>
        <Pressable
          onPress={() => router.push('/add-card' as any)}
          style={styles.addBtn}
        >
          <Plus size={16} color="#fff" strokeWidth={2.5} />
        </Pressable>
      </View>

      {/* Ring chart */}
      <View style={styles.heroCard}>
        <WealthRing total={totalValue} size={160} segments={ringSegments} />
        <Text style={styles.heroSub}>
          across {userCards.length} card{userCards.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Expiring soon */}
      {expiring.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>EXPIRING SOON</Text>
            <Pressable onPress={() => router.push('/(tabs)/benefits' as any)}>
              <Text style={styles.viewAll}>View all</Text>
            </Pressable>
          </View>
          {expiring.map((r) => (
            <ExpiringRow
              key={r.id}
              reminder={r}
              onPress={() => router.push(`/benefit-detail/${r.id}` as any)}
            />
          ))}
        </View>
      )}

      {/* Wallet */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>MY WALLET</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.walletScroll}>
          {userCards.map((uc) => (
            <Pressable
              key={uc.id}
              onPress={() => router.push(`/card-detail/${uc.id}` as any)}
              style={styles.walletCardWrap}
            >
              <GradientCardSurface
                gradientKey={uc.cards?.gradient_key ?? 'default'}
                style={styles.walletCard}
              >
                <View>
                  <Text style={styles.walletCardName}>{uc.cards?.name ?? '—'}</Text>
                  <Text style={styles.walletCardIssuer}>{uc.cards?.issuer}</Text>
                </View>
                <View style={styles.walletCardBottom}>
                  <Text style={styles.walletLastFour}>
                    {uc.last_four ? `•••• ${uc.last_four}` : ''}
                  </Text>
                  {uc.cards?.annual_fee != null && (
                    <Text style={styles.walletAnnualFee}>${uc.cards.annual_fee}/yr</Text>
                  )}
                </View>
              </GradientCardSurface>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Quote */}
      <View style={styles.quote}>
        <View style={styles.quoteBorder} />
        <Text style={styles.quoteText}>
          "True wealth is the ability to move through the world with grace, unencumbered by the friction of travel."
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Sub-components ───

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ExpiringRow({ reminder, onPress }: { reminder: ExpiringReminder; onPress: () => void }) {
  const days = differenceInDays(parseISO(reminder.period_end), new Date());
  const urgentColor = days <= 7 ? colors.urgent : days <= 30 ? colors.warn : colors.muted;
  const title = reminder.benefits?.title ?? 'Benefit';
  const cardName = reminder.user_cards?.cards?.name ?? '';
  const value = reminder.benefits?.value;
  const remindDate = format(parseISO(reminder.remind_at), 'MMM d');

  return (
    <Pressable onPress={onPress} style={styles.expiringRow}>
      <View style={[styles.expiringAccent, { backgroundColor: urgentColor }]} />
      <View style={styles.expiringContent}>
        <View style={styles.expiringTop}>
          <Text style={styles.expiringCard}>{cardName}</Text>
          <Text style={styles.expiringDate}>{remindDate}</Text>
        </View>
        <Text style={styles.expiringTitle}>{title}</Text>
      </View>
      <View style={styles.expiringRight}>
        {value != null && <Text style={styles.expiringValue}>${value}</Text>}
        <View style={[styles.expiryBadge, {
          backgroundColor: days <= 7 ? colors.urgentBg : colors.warnBg,
        }]}>
          <Text style={[styles.expiryBadgeText, {
            color: days <= 7 ? colors.urgent : colors.warn,
          }]}>
            {days <= 0 ? 'TODAY' : `${days}d left`}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>Your privileges{'\n'}await curation.</Text>
      <Text style={styles.emptySub}>
        Add your first card to begin tracking benefits. Every credit has a deadline — we ensure none are missed.
      </Text>
      <Pressable onPress={onAdd} style={styles.emptyBtn}>
        <Plus size={16} color="#fff" strokeWidth={2.5} />
        <Text style={styles.emptyBtnLabel}>ADD TO VAULT</Text>
      </Pressable>
    </View>
  );
}

// ─── Styles ───
const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingHorizontal: spacing.screen, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },

  // ─── Desktop ───
  desktopContainer: { padding: 40, paddingHorizontal: 48, maxWidth: 1100, width: '100%' },
  desktopHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40,
  },
  desktopEyebrow: {
    fontFamily: fontSans.medium, fontSize: 11, color: colors.muted,
    letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12,
  },
  desktopHero: {
    fontFamily: fontSerif.boldItalic, fontSize: 42, color: colors.text,
    letterSpacing: -1, lineHeight: 50,
  },
  desktopHeroSub: {
    fontFamily: fontSans.regular, fontSize: 13, color: colors.muted, marginTop: 8,
  },
  bento: { flexDirection: 'row', gap: 20, marginBottom: 40 },
  bentoCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: 24,
  },
  bentoCol1: { flex: 1 },
  bentoCol2: { flex: 1.2 },
  bentoCol3: { flex: 1 },
  bentoTitle: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 16,
  },
  bentoTitleRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16,
  },
  bentoEmpty: { paddingVertical: 24, alignItems: 'center' },
  bentoEmptyText: { fontFamily: fontSans.regular, fontSize: 13, color: colors.muted, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  statCell: {
    flex: 1, backgroundColor: colors.bg, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, padding: 12, alignItems: 'center',
  },
  statValue: { fontFamily: fontSerif.bold, fontSize: 18, color: colors.text, marginBottom: 2 },
  statLabel: { fontFamily: fontSans.regular, fontSize: 10, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  quoteBlock: { flexDirection: 'row', gap: 12, marginTop: 20 },
  quoteLine: { width: 2, backgroundColor: colors.gold, borderRadius: 1 },
  quoteText: { fontFamily: fontSerif.italic, fontSize: 12, color: colors.muted, lineHeight: 18, flex: 1 },
  walletSection: { marginBottom: 40 },
  walletGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  walletGridItem: { width: 'calc(33.33% - 11px)' as any },

  // ─── Mobile ───
  headerRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between', marginBottom: 28,
  },
  greeting: {
    fontFamily: fontSans.medium, fontSize: 9, color: colors.muted,
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8,
  },
  name: { fontFamily: fontSerif.bold, fontSize: 28, color: colors.text, letterSpacing: -0.5, lineHeight: 34 },
  heroSubMobile: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted, marginTop: 6 },
  heroCard: { marginBottom: 32, alignItems: 'center' },
  heroSub: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted, marginTop: 12, textAlign: 'center' },
  section: { marginBottom: 32 },
  sectionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14,
  },
  sectionLabel: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12,
  },
  viewAll: { fontFamily: fontSans.medium, fontSize: 12, color: colors.gold },

  // Shared add button
  addBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center',
  },
  addLabel: { fontFamily: fontSans.medium, fontSize: 10, color: '#fff', letterSpacing: 0.6 },

  // Expiring row (shared mobile + desktop col2)
  expiringRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: 10, overflow: 'hidden',
  },
  expiringAccent: { width: 3, alignSelf: 'stretch' },
  expiringContent: { flex: 1, padding: 14 },
  expiringTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  expiringCard: { fontFamily: fontSans.medium, fontSize: 11, color: colors.text, flex: 1 },
  expiringDate: { fontFamily: fontSans.regular, fontSize: 11, color: colors.muted },
  expiringTitle: { fontFamily: fontSerif.semiBold, fontSize: 15, color: colors.text },
  expiringRight: { paddingRight: 14, alignItems: 'flex-end', gap: 6 },
  expiringValue: { fontFamily: fontSerif.bold, fontSize: 16, color: colors.gold },
  expiryBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  expiryBadgeText: { fontFamily: fontSans.medium, fontSize: 10, letterSpacing: 0.5 },

  // Wallet card (shared)
  walletScroll: { marginHorizontal: -spacing.screen },
  walletCardWrap: { paddingLeft: spacing.screen, paddingBottom: 4 },
  walletCard: { width: 240, height: 151, paddingVertical: 18, paddingHorizontal: 20, justifyContent: 'space-between' },
  walletCardName: { fontFamily: fontSerif.bold, fontSize: 16, color: '#fff', letterSpacing: -0.2, marginBottom: 3 },
  walletCardIssuer: { fontFamily: fontSans.regular, fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  walletCardBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  walletLastFour: { fontFamily: fontSans.medium, fontSize: 13, color: 'rgba(255,255,255,0.7)', letterSpacing: 2 },
  walletAnnualFee: { fontFamily: fontSans.regular, fontSize: 10, color: 'rgba(255,255,255,0.45)' },

  // Quote (mobile)
  quote: { flexDirection: 'row', gap: 16, marginTop: 8 },
  quoteBorder: { width: 2, backgroundColor: colors.gold, borderRadius: 1 },

  // Empty state
  empty: { paddingTop: 60, alignItems: 'center' },
  emptyTitle: {
    fontFamily: fontSerif.bold, fontSize: 28, color: colors.text,
    textAlign: 'center', letterSpacing: -0.5, lineHeight: 36, marginBottom: 14,
  },
  emptySub: {
    fontFamily: fontSans.regular, fontSize: 14, color: colors.muted,
    textAlign: 'center', lineHeight: 22, marginBottom: 32,
  },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.text, paddingHorizontal: 24, paddingVertical: 14, borderRadius: radius.sm,
  },
  emptyBtnLabel: { fontFamily: fontSans.medium, fontSize: 11, color: '#fff', letterSpacing: 0.8 },
});
