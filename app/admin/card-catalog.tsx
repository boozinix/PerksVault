import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable,
  ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Plus, Pencil, List } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { CardSurface } from '@/components/CardSurface';
import { theme } from '@/lib/theme';
import { useAdminGuard } from '@/lib/useAdminGuard';

type Card = {
  id: string;
  name: string;
  issuer: string;
  network: string | null;
  annual_fee: number | null;
  gradient_key: string;
  is_active: boolean;
};

export default function CardCatalog() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const ready = useAdminGuard();

  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCards = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cards')
      .select('id, name, issuer, network, annual_fee, gradient_key, is_active')
      .order('issuer', { ascending: true })
      .order('name', { ascending: true });

    if (!error && data) setCards(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (ready) loadCards();
  }, [ready, loadCards]);

  const toggleActive = async (card: Card) => {
    const next = !card.is_active;
    const { error } = await supabase
      .from('cards')
      .update({ is_active: next })
      .eq('id', card.id);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, is_active: next } : c))
      );
    }
  };

  if (!ready) return <View style={[styles.container, { paddingTop: insets.top }]} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
        <Text style={styles.title}>Card Catalog</Text>
        <Pressable
          onPress={() => router.push('/admin/card-form' as any)}
          style={styles.addBtn}
        >
          <Plus size={18} color={theme.colors.gold} strokeWidth={2} />
          <Text style={styles.addLabel}>Add</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.gold} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.count}>{cards.length} cards</Text>
          {cards.map((card) => (
            <CardSurface key={card.id} style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardName, !card.is_active && styles.inactive]}>
                    {card.name}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {card.issuer}
                    {card.annual_fee != null ? `  ·  $${card.annual_fee}/yr` : ''}
                  </Text>
                </View>
                <View style={styles.actions}>
                  {/* Benefits */}
                  <Pressable
                    onPress={() => router.push(`/admin/benefits/${card.id}` as any)}
                    style={styles.actionBtn}
                  >
                    <List size={15} color={theme.colors.textMuted} strokeWidth={1.75} />
                  </Pressable>
                  {/* Edit */}
                  <Pressable
                    onPress={() =>
                      router.push({ pathname: '/admin/card-form' as any, params: { id: card.id } })
                    }
                    style={styles.actionBtn}
                  >
                    <Pencil size={15} color={theme.colors.textMuted} strokeWidth={1.75} />
                  </Pressable>
                  {/* Active toggle */}
                  <Pressable
                    onPress={() => toggleActive(card)}
                    style={[
                      styles.toggleBtn,
                      card.is_active ? styles.toggleOn : styles.toggleOff,
                    ]}
                  >
                    <Text style={[styles.toggleLabel, card.is_active ? styles.toggleOnLabel : styles.toggleOffLabel]}>
                      {card.is_active ? 'ON' : 'OFF'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </CardSurface>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.screen,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backBtn: { padding: 4, marginRight: 12 },
  title: { flex: 1, fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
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
  scroll: { paddingHorizontal: theme.spacing.screen, paddingVertical: 16, paddingBottom: 40 },
  count: { fontSize: 12, color: theme.colors.textMuted, marginBottom: 12, letterSpacing: 0.4 },
  card: { marginBottom: 8, paddingVertical: 14, paddingHorizontal: 16 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 2 },
  inactive: { color: theme.colors.textMuted },
  cardMeta: { fontSize: 12, color: theme.colors.textSecondary },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1,
  },
  toggleOn: {
    backgroundColor: theme.colors.successBg,
    borderColor: theme.colors.successBorder,
  },
  toggleOff: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
  },
  toggleLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  toggleOnLabel: { color: theme.colors.success },
  toggleOffLabel: { color: theme.colors.textMuted },
});
