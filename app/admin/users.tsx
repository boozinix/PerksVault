import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Users, CreditCard, Bell, RefreshCw } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { CardSurface } from '@/components/CardSurface';
import { theme } from '@/lib/theme';
import { useAdminGuard } from '@/lib/useAdminGuard';

type Stats = {
  user_count: number;
  user_card_count: number;
  reminder_count: number;
  active_reminders: number;
};

export default function UserOverview() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const ready = useAdminGuard();

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('get_app_stats');
    if (rpcError) {
      // RPC not set up yet — fall back gracefully
      setError('Run admin_write_policy.sql in Supabase to enable stats.');
    } else {
      setStats(data as Stats);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (ready) loadStats();
  }, [ready]);

  if (!ready) return <View style={[styles.container, { paddingTop: insets.top }]} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
        <Text style={styles.title}>User Overview</Text>
        <Pressable onPress={loadStats} style={styles.refreshBtn}>
          <RefreshCw size={16} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={theme.colors.gold} />
          </View>
        ) : error ? (
          <CardSurface style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </CardSurface>
        ) : stats ? (
          <>
            <StatCard
              icon={Users}
              color={theme.colors.gold}
              value={stats.user_count}
              label="Registered Users"
            />
            <StatCard
              icon={CreditCard}
              color={theme.colors.coral}
              value={stats.user_card_count}
              label="Cards Saved by Users"
            />
            <StatCard
              icon={Bell}
              color={theme.colors.success}
              value={stats.active_reminders}
              label="Active Reminders"
              sub={`${stats.reminder_count} total generated`}
            />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function StatCard({
  icon: Icon,
  color,
  value,
  label,
  sub,
}: {
  icon: React.ComponentType<any>;
  color: string;
  value: number;
  label: string;
  sub?: string;
}) {
  return (
    <CardSurface style={styles.statCard}>
      <View style={styles.statRow}>
        <View style={[styles.iconWrap, { backgroundColor: `${color}18` }]}>
          <Icon size={20} color={color} strokeWidth={1.75} />
        </View>
        <View style={styles.statText}>
          <Text style={styles.statValue}>{value.toLocaleString()}</Text>
          <Text style={styles.statLabel}>{label}</Text>
          {sub && <Text style={styles.statSub}>{sub}</Text>}
        </View>
      </View>
    </CardSurface>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  center: { paddingTop: 60, alignItems: 'center' },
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
  refreshBtn: { padding: 8 },
  scroll: { paddingHorizontal: theme.spacing.screen, paddingVertical: 20, paddingBottom: 40 },
  statCard: { marginBottom: 12, paddingVertical: 18, paddingHorizontal: 18 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconWrap: { width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statText: { flex: 1 },
  statValue: { fontSize: 32, fontWeight: '800', color: theme.colors.textPrimary, letterSpacing: -0.5 },
  statLabel: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  statSub: { fontSize: 11, color: theme.colors.textMuted, marginTop: 3 },
  errorCard: { paddingVertical: 20 },
  errorText: { fontSize: 14, color: theme.colors.warning, textAlign: 'center', lineHeight: 20 },
});
