import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  Pressable, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { theme } from '@/lib/theme';
import { useAdminGuard } from '@/lib/useAdminGuard';

const GRADIENT_OPTIONS = [
  { key: 'amexPlatinum', label: 'Amex Platinum' },
  { key: 'amexGold', label: 'Amex Gold' },
  { key: 'chaseSapphire', label: 'Chase Sapphire' },
  { key: 'capitalVenture', label: 'Capital Venture' },
  { key: 'citiStrata', label: 'Citi Strata' },
  { key: 'default', label: 'Default' },
];

const NETWORK_OPTIONS = ['Visa', 'Mastercard', 'Amex', 'Discover'];

type FormState = {
  name: string;
  issuer: string;
  network: string;
  annual_fee: string;
  gradient_key: string;
};

const EMPTY: FormState = {
  name: '',
  issuer: '',
  network: '',
  annual_fee: '',
  gradient_key: 'default',
};

export default function CardFormScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const ready = useAdminGuard();

  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(isEdit);

  useEffect(() => {
    if (!ready || !isEdit) return;
    supabase
      .from('cards')
      .select('name, issuer, network, annual_fee, gradient_key')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (data) {
          setForm({
            name: data.name,
            issuer: data.issuer,
            network: data.network ?? '',
            annual_fee: data.annual_fee != null ? String(data.annual_fee) : '',
            gradient_key: data.gradient_key ?? 'default',
          });
        }
        if (error) Alert.alert('Error', error.message);
        setInitializing(false);
      });
  }, [ready, isEdit, id]);

  const set = (key: keyof FormState) => (val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const save = async () => {
    if (!form.name.trim() || !form.issuer.trim()) {
      Alert.alert('Required', 'Name and issuer are required.');
      return;
    }
    setLoading(true);
    const payload = {
      name: form.name.trim(),
      issuer: form.issuer.trim(),
      network: form.network.trim() || null,
      annual_fee: form.annual_fee ? parseFloat(form.annual_fee) : null,
      gradient_key: form.gradient_key,
    };

    const { error } = isEdit
      ? await supabase.from('cards').update(payload).eq('id', id as string)
      : await supabase.from('cards').insert(payload);

    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      router.back();
    }
  };

  const deleteCard = async () => {
    if (!isEdit) return;
    Alert.alert(
      'Delete Card',
      'This will also delete all associated benefits. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase.from('cards').delete().eq('id', id as string);
            if (error) Alert.alert('Error', error.message);
            else router.back();
          },
        },
      ]
    );
  };

  if (!ready || initializing) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={theme.colors.gold} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
        <Text style={styles.title}>{isEdit ? 'Edit Card' : 'New Card'}</Text>
        {isEdit && (
          <Pressable onPress={deleteCard} style={styles.deleteBtn}>
            <Trash2 size={18} color={theme.colors.coral} strokeWidth={1.75} />
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Field label="Card Name *">
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={set('name')}
            placeholder="e.g. The Platinum Card"
            placeholderTextColor={theme.colors.textMuted}
          />
        </Field>

        <Field label="Issuer *">
          <TextInput
            style={styles.input}
            value={form.issuer}
            onChangeText={set('issuer')}
            placeholder="e.g. American Express"
            placeholderTextColor={theme.colors.textMuted}
          />
        </Field>

        <Field label="Annual Fee ($)">
          <TextInput
            style={styles.input}
            value={form.annual_fee}
            onChangeText={set('annual_fee')}
            placeholder="695"
            placeholderTextColor={theme.colors.textMuted}
            keyboardType="numeric"
          />
        </Field>

        <Field label="Network">
          <View style={styles.chips}>
            {NETWORK_OPTIONS.map((n) => (
              <Chip
                key={n}
                label={n}
                selected={form.network === n}
                onPress={() => set('network')(form.network === n ? '' : n)}
              />
            ))}
          </View>
        </Field>

        <Field label="Card Style">
          <View style={styles.chips}>
            {GRADIENT_OPTIONS.map((g) => (
              <Chip
                key={g.key}
                label={g.label}
                selected={form.gradient_key === g.key}
                onPress={() => set('gradient_key')(g.key)}
              />
            ))}
          </View>
        </Field>

        <View style={styles.saveRow}>
          <Button label={loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Card'} onPress={save} loading={loading} />
        </View>
      </ScrollView>
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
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
  deleteBtn: { padding: 8 },
  scroll: { paddingHorizontal: theme.spacing.screen, paddingVertical: 24, paddingBottom: 60 },
  field: { marginBottom: 20 },
  label: { fontSize: 12, fontWeight: '600', color: theme.colors.textMuted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 },
  input: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.input,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'web' ? 12 : 14,
    fontSize: 15,
    color: theme.colors.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.chip,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  chipSelected: {
    borderColor: theme.colors.goldBorder,
    backgroundColor: theme.colors.goldBg,
  },
  chipLabel: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '500' },
  chipLabelSelected: { color: theme.colors.gold, fontWeight: '600' },
  saveRow: { marginTop: 12 },
});
