import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable,
  TextInput, ActivityIndicator, Alert, Modal, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Plus, Pencil, Trash2, X } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { CardSurface } from '@/components/CardSurface';
import { Button } from '@/components/Button';
import { theme } from '@/lib/theme';
import { useAdminGuard } from '@/lib/useAdminGuard';

type Benefit = {
  id: string;
  card_id: string;
  title: string;
  description: string | null;
  value: number | null;
  frequency: string;
  reset_logic: string;
  reset_month: number | null;
  period_years: number;
  reminder_default_days: number;
  category: string | null;
  is_active: boolean;
  sort_order: number;
};

type BenefitForm = {
  title: string;
  description: string;
  value: string;
  frequency: string;
  reset_logic: string;
  reset_month: string;
  period_years: string;
  reminder_default_days: string;
  category: string;
  sort_order: string;
};

const EMPTY_FORM: BenefitForm = {
  title: '',
  description: '',
  value: '',
  frequency: 'annual',
  reset_logic: 'calendar_year',
  reset_month: '1',
  period_years: '1',
  reminder_default_days: '7',
  category: 'travel',
  sort_order: '0',
};

const FREQUENCY_OPTS = ['monthly', 'quarterly', 'semi-annual', 'annual', 'multi-year'];
const RESET_OPTS = ['calendar_month', 'calendar_year', 'account_anniversary'];
const CATEGORY_OPTS = ['travel', 'dining', 'entertainment', 'wellness', 'retail'];

export default function BenefitsList() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const ready = useAdminGuard();

  const [cardName, setCardName] = useState('');
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BenefitForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [cardRes, benefitRes] = await Promise.all([
      supabase.from('cards').select('name').eq('id', cardId).single(),
      supabase
        .from('benefits')
        .select('*')
        .eq('card_id', cardId)
        .order('sort_order', { ascending: true })
        .order('title', { ascending: true }),
    ]);
    if (cardRes.data) setCardName(cardRes.data.name);
    if (benefitRes.data) setBenefits(benefitRes.data);
    setLoading(false);
  }, [cardId]);

  useEffect(() => {
    if (ready) loadData();
  }, [ready, loadData]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: String(benefits.length + 1) });
    setModalVisible(true);
  };

  const openEdit = (b: Benefit) => {
    setEditingId(b.id);
    setForm({
      title: b.title,
      description: b.description ?? '',
      value: b.value != null ? String(b.value) : '',
      frequency: b.frequency,
      reset_logic: b.reset_logic,
      reset_month: b.reset_month != null ? String(b.reset_month) : '1',
      period_years: String(b.period_years),
      reminder_default_days: String(b.reminder_default_days),
      category: b.category ?? 'travel',
      sort_order: String(b.sort_order),
    });
    setModalVisible(true);
  };

  const set = (key: keyof BenefitForm) => (val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const saveBenefit = async () => {
    if (!form.title.trim()) {
      Alert.alert('Required', 'Title is required.');
      return;
    }
    setSaving(true);
    const payload = {
      card_id: cardId,
      title: form.title.trim(),
      description: form.description.trim() || null,
      value: form.value ? parseFloat(form.value) : null,
      frequency: form.frequency,
      reset_logic: form.reset_logic,
      reset_month: form.reset_month ? parseInt(form.reset_month) : null,
      period_years: parseInt(form.period_years) || 1,
      reminder_default_days: parseInt(form.reminder_default_days) || 7,
      category: form.category || null,
      sort_order: parseInt(form.sort_order) || 0,
    };

    const { error } = editingId
      ? await supabase.from('benefits').update(payload).eq('id', editingId)
      : await supabase.from('benefits').insert(payload);

    setSaving(false);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setModalVisible(false);
      loadData();
    }
  };

  const deleteBenefit = async (id: string) => {
    Alert.alert('Delete Benefit', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('benefits').delete().eq('id', id);
          if (error) Alert.alert('Error', error.message);
          else setBenefits((prev) => prev.filter((b) => b.id !== id));
        },
      },
    ]);
  };

  if (!ready) return <View style={[styles.container, { paddingTop: insets.top }]} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>Benefits</Text>
          {cardName ? <Text style={styles.subtitle}>{cardName}</Text> : null}
        </View>
        <Pressable onPress={openAdd} style={styles.addBtn}>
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
          <Text style={styles.count}>{benefits.length} benefits</Text>
          {benefits.map((b) => (
            <CardSurface key={b.id} style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.cardInfo}>
                  <Text style={styles.benefitTitle}>{b.title}</Text>
                  <View style={styles.metaRow}>
                    <FreqBadge freq={b.frequency} />
                    {b.value != null && (
                      <Text style={styles.value}>${b.value}</Text>
                    )}
                    {b.category ? (
                      <Text style={styles.category}>{b.category}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={styles.rowActions}>
                  <Pressable onPress={() => openEdit(b)} style={styles.iconBtn}>
                    <Pencil size={14} color={theme.colors.textMuted} strokeWidth={1.75} />
                  </Pressable>
                  <Pressable onPress={() => deleteBenefit(b.id)} style={styles.iconBtn}>
                    <Trash2 size={14} color={theme.colors.coral} strokeWidth={1.75} />
                  </Pressable>
                </View>
              </View>
            </CardSurface>
          ))}
        </ScrollView>
      )}

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Benefit' : 'New Benefit'}</Text>
            <Pressable onPress={() => setModalVisible(false)} style={styles.closeBtn}>
              <X size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <MField label="Title *">
              <TextInput style={styles.input} value={form.title} onChangeText={set('title')}
                placeholder="e.g. Uber Cash" placeholderTextColor={theme.colors.textMuted} />
            </MField>

            <MField label="Description">
              <TextInput style={[styles.input, styles.textarea]} value={form.description}
                onChangeText={set('description')} multiline numberOfLines={3}
                placeholder="Short description of the benefit"
                placeholderTextColor={theme.colors.textMuted} />
            </MField>

            <View style={styles.row2}>
              <View style={styles.half}>
                <MField label="Value ($)">
                  <TextInput style={styles.input} value={form.value} onChangeText={set('value')}
                    keyboardType="numeric" placeholder="50" placeholderTextColor={theme.colors.textMuted} />
                </MField>
              </View>
              <View style={styles.half}>
                <MField label="Remind Days Before">
                  <TextInput style={styles.input} value={form.reminder_default_days}
                    onChangeText={set('reminder_default_days')} keyboardType="numeric"
                    placeholder="7" placeholderTextColor={theme.colors.textMuted} />
                </MField>
              </View>
            </View>

            <MField label="Frequency">
              <View style={styles.chips}>
                {FREQUENCY_OPTS.map((f) => (
                  <SelectChip key={f} label={f} selected={form.frequency === f} onPress={() => set('frequency')(f)} />
                ))}
              </View>
            </MField>

            <MField label="Reset Logic">
              <View style={styles.chips}>
                {RESET_OPTS.map((r) => (
                  <SelectChip key={r} label={r.replace('_', ' ')} selected={form.reset_logic === r} onPress={() => set('reset_logic')(r)} />
                ))}
              </View>
            </MField>

            {form.frequency === 'multi-year' && (
              <MField label="Period Years">
                <TextInput style={styles.input} value={form.period_years}
                  onChangeText={set('period_years')} keyboardType="numeric"
                  placeholder="4" placeholderTextColor={theme.colors.textMuted} />
              </MField>
            )}

            <MField label="Category">
              <View style={styles.chips}>
                {CATEGORY_OPTS.map((c) => (
                  <SelectChip key={c} label={c} selected={form.category === c} onPress={() => set('category')(c)} />
                ))}
              </View>
            </MField>

            <MField label="Sort Order">
              <TextInput style={styles.input} value={form.sort_order}
                onChangeText={set('sort_order')} keyboardType="numeric"
                placeholder="1" placeholderTextColor={theme.colors.textMuted} />
            </MField>

            <View style={styles.saveRow}>
              <Button
                label={saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Benefit'}
                onPress={saveBenefit}
                loading={saving}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

function FreqBadge({ freq }: { freq: string }) {
  const colors: Record<string, string> = {
    monthly: theme.colors.success,
    quarterly: theme.colors.gold,
    'semi-annual': theme.colors.warning,
    annual: theme.colors.coral,
    'multi-year': '#7C3AED',
  };
  return (
    <View style={[styles.freqBadge, { backgroundColor: `${colors[freq] ?? theme.colors.textMuted}18` }]}>
      <Text style={[styles.freqLabel, { color: colors[freq] ?? theme.colors.textMuted }]}>{freq}</Text>
    </View>
  );
}

function MField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.mfield}>
      <Text style={styles.mlabel}>{label}</Text>
      {children}
    </View>
  );
}

function SelectChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSel]}>
      <Text style={[styles.chipText, selected && styles.chipTextSel]}>{label}</Text>
    </Pressable>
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
  headerText: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  subtitle: { fontSize: 12, color: theme.colors.textMuted, marginTop: 1 },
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
  card: { marginBottom: 8, paddingVertical: 12, paddingHorizontal: 14 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  cardInfo: { flex: 1 },
  benefitTitle: { fontSize: 14, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  freqBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 3 },
  freqLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  value: { fontSize: 12, color: theme.colors.gold, fontWeight: '600' },
  category: { fontSize: 11, color: theme.colors.textMuted },
  rowActions: { flexDirection: 'row', gap: 6 },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Modal
  modal: { flex: 1, backgroundColor: theme.colors.bg },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.screen,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary },
  closeBtn: { padding: 6 },
  modalScroll: { paddingHorizontal: theme.spacing.screen, paddingVertical: 20, paddingBottom: 60 },
  mfield: { marginBottom: 18 },
  mlabel: { fontSize: 11, fontWeight: '600', color: theme.colors.textMuted, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 7 },
  input: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.input,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'web' ? 10 : 13,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  textarea: { height: 80, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  chipSel: { borderColor: theme.colors.goldBorder, backgroundColor: theme.colors.goldBg },
  chipText: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '500' },
  chipTextSel: { color: theme.colors.gold, fontWeight: '600' },
  saveRow: { marginTop: 8 },
});
