import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { GradientCardSurface } from '@/components/GradientCardSurface';
import { theme } from '@/lib/theme';

type UserCard = {
  id: string;
  card_id: string;
  last_four: string | null;
  application_date: string;
  created_at: string;
  cards: { name: string; issuer: string; annual_fee: number | null; gradient_key: string } | null;
};

export default function CardsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState<UserCard[]>([]);

  const loadCards = useCallback(async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) { setLoading(false); return; }

    const { data } = await supabase
      .from('user_cards')
      .select('id, card_id, last_four, application_date, created_at, cards(name, issuer, annual_fee, gradient_key)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setCards((data ?? []) as unknown as UserCard[]);
    setLoading(false);
  }, []);

  // Reload whenever this tab comes into focus (e.g. after adding a card)
  useFocusEffect(useCallback(() => { loadCards(); }, [loadCards]));

  const removeCard = (uc: UserCard) => {
    Alert.alert(
      'Remove Card',
      `Remove ${uc.cards?.name ?? 'this card'}? This will also delete all its reminders.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase.from('user_cards').delete().eq('id', uc.id);
            if (error) Alert.alert('Error', error.message);
            else setCards((prev) => prev.filter((c) => c.id !== uc.id));
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Cards</Text>
        <Pressable
          onPress={() => router.push('/add-card' as any)}
          style={styles.addBtn}
        >
          <Plus size={18} color={theme.colors.gold} strokeWidth={2} />
          <Text style={styles.addLabel}>Add</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.gold} size="large" />
        </View>
      ) : cards.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No cards yet</Text>
          <Text style={styles.emptySub}>Add your first card to start tracking benefits</Text>
          <Pressable onPress={() => router.push('/add-card' as any)} style={styles.emptyBtn}>
            <Plus size={16} color={theme.colors.bg} strokeWidth={2} />
            <Text style={styles.emptyBtnLabel}>Add card</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.count}>{cards.length} card{cards.length !== 1 ? 's' : ''}</Text>
          {cards.map((uc) => (
            <View key={uc.id} style={styles.cardWrap}>
              <Pressable
                style={styles.cardPressable}
                onPress={() => router.push(`/card-detail/${uc.id}` as any)}
              >
                <GradientCardSurface
                  gradientKey={uc.cards?.gradient_key ?? 'default'}
                  style={styles.gradCard}
                >
                  <View style={styles.cardTop}>
                    <View>
                      <Text style={styles.cardName}>{uc.cards?.name ?? '—'}</Text>
                      <Text style={styles.cardIssuer}>{uc.cards?.issuer}</Text>
                    </View>
                    {uc.cards?.annual_fee != null && (
                      <View style={styles.feeBadge}>
                        <Text style={styles.feeText}>${uc.cards.annual_fee}/yr</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.cardBottom}>
                    {uc.last_four ? (
                      <Text style={styles.lastFour}>•••• {uc.last_four}</Text>
                    ) : (
                      <Text style={styles.lastFour}>Tap to view benefits</Text>
                    )}
                  </View>
                </GradientCardSurface>
              </Pressable>

              {/* Delete */}
              <Pressable onPress={() => removeCard(uc)} style={styles.deleteBtn}>
                <Trash2 size={14} color={theme.colors.textMuted} strokeWidth={1.75} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screen,
    paddingBottom: 16,
    paddingTop: 4,
  },
  title: { fontSize: 28, fontWeight: '800', color: theme.colors.textPrimary, letterSpacing: -0.5 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.button,
    borderWidth: 1,
    borderColor: theme.colors.goldBorder,
    backgroundColor: theme.colors.goldBg,
  },
  addLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.gold },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 14, color: theme.colors.textMuted, textAlign: 'center', lineHeight: 20 },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.gold,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: theme.radius.button,
    marginTop: 8,
  },
  emptyBtnLabel: { fontSize: 14, fontWeight: '700', color: theme.colors.bg },
  scroll: { paddingHorizontal: theme.spacing.screen, paddingBottom: 40 },
  count: { fontSize: 12, color: theme.colors.textMuted, marginBottom: 16, letterSpacing: 0.4 },
  cardWrap: { marginBottom: 12, position: 'relative' },
  cardPressable: { flex: 1 },
  gradCard: { paddingVertical: 20 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  cardName: { fontSize: 18, fontWeight: '700', color: '#fff', letterSpacing: -0.2 },
  cardIssuer: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  feeBadge: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  feeText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lastFour: { fontSize: 13, color: 'rgba(255,255,255,0.5)', letterSpacing: 1 },
  deleteBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
