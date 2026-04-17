import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, TextInput, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Search } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { GradientCardSurface } from '@/components/GradientCardSurface';
import { colors, spacing, radius, fontSerif, fontSans } from '@/lib/theme';
import { canAddCard, FREE_CARD_LIMIT } from '@/lib/subscription';
import { PaywallModal } from '@/components/PaywallModal';

type CatalogCard = {
  id: string;
  name: string;
  issuer: string;
  network: string | null;
  annual_fee: number | null;
  gradient_key: string;
};

export default function AddCardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [cards, setCards] = useState<CatalogCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    const init = async () => {
      const [{ data }, allowed] = await Promise.all([
        supabase
          .from('cards')
          .select('id, name, issuer, network, annual_fee, gradient_key')
          .eq('is_active', true)
          .order('issuer', { ascending: true })
          .order('name', { ascending: true }),
        canAddCard(),
      ]);
      setCards((data ?? []) as CatalogCard[]);
      setLoading(false);
      if (!allowed) setShowPaywall(true);
    };
    init();
  }, []);

  const filtered = cards.filter((c) => {
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.issuer.toLowerCase().includes(q) ||
      (c.network ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <PaywallModal
        visible={showPaywall}
        onClose={() => { setShowPaywall(false); router.back(); }}
        reason={`Free plan supports up to ${FREE_CARD_LIMIT} cards. Upgrade to add unlimited cards.`}
      />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.muted} strokeWidth={1.75} />
        </Pressable>
        <View>
          <Text style={styles.eyebrow}>ACQUISITION GALLERY</Text>
          <Text style={styles.title}>Find the metal that{'\n'}serves your <Text style={styles.titleItalic}>lifestyle.</Text></Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Search size={16} color={colors.muted} strokeWidth={1.75} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search cards…"
          placeholderTextColor={colors.muted}
          autoFocus
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.hint}>
            {filtered.length} card{filtered.length !== 1 ? 's' : ''} in catalog
          </Text>
          {filtered.map((card) => (
            <Pressable
              key={card.id}
              onPress={() => router.push(`/add-card/${card.id}` as any)}
              style={styles.cardWrap}
            >
              {/* Credit card: standard ratio 1.586:1, full width */}
              <GradientCardSurface gradientKey={card.gradient_key} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardName}>{card.name}</Text>
                  <Text style={styles.cardIssuer}>{card.issuer}</Text>
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.cardNetwork}>{card.network ?? ''}</Text>
                  {card.annual_fee != null && (
                    <View style={styles.feeBadge}>
                      <Text style={styles.feeText}>${card.annual_fee}/yr</Text>
                    </View>
                  )}
                </View>
              </GradientCardSurface>
            </Pressable>
          ))}

          {/* Quote */}
          <View style={styles.quote}>
            <View style={styles.quoteBorder} />
            <Text style={styles.quoteText}>
              "Choosing a card is an exercise in knowing exactly what you possess, and how to honor it."
            </Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.screen, paddingVertical: 16, gap: 12,
  },
  backBtn: { padding: 4 },
  eyebrow: { fontFamily: fontSans.medium, fontSize: 9, color: colors.gold, letterSpacing: 1.5, marginBottom: 6 },
  title: { fontFamily: fontSerif.bold, fontSize: 22, color: colors.text, letterSpacing: -0.5, lineHeight: 28 },
  titleItalic: { fontFamily: fontSerif.boldItalic, color: colors.text },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: spacing.screen, marginBottom: 16,
    backgroundColor: colors.surface, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12,
  },
  searchInput: {
    flex: 1, fontFamily: fontSans.regular, fontSize: 14, color: colors.text,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: spacing.screen, paddingTop: 4 },
  hint: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted, marginBottom: 14 },
  // Cap card width so aspectRatio doesn't blow up on wide web screens
  cardWrap: { marginBottom: 14, maxWidth: 400, width: '100%', alignSelf: 'center' },
  card: { aspectRatio: 1.586, paddingVertical: 20, paddingHorizontal: 22, justifyContent: 'space-between' },
  cardTop: { flex: 1 },
  cardName: { fontFamily: fontSerif.bold, fontSize: 20, color: '#fff', letterSpacing: -0.2, marginBottom: 4 },
  cardIssuer: { fontFamily: fontSans.regular, fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  cardBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  cardNetwork: { fontFamily: fontSans.medium, fontSize: 11, color: 'rgba(255,255,255,0.45)', letterSpacing: 0.5 },
  feeBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: radius.full,
  },
  feeText: { fontFamily: fontSans.medium, fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  quote: { flexDirection: 'row', gap: 14, marginTop: 24, marginBottom: 8 },
  quoteBorder: { width: 2, backgroundColor: colors.gold, borderRadius: 1 },
  quoteText: { fontFamily: fontSerif.italic, fontSize: 13, color: colors.muted, lineHeight: 20, flex: 1 },
});
