import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle2, XCircle, RefreshCw } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { CardSurface } from '@/components/CardSurface';
import { theme } from '@/lib/theme';
import { useAdminGuard } from '@/lib/useAdminGuard';

type CheckResult = {
  name: string;
  status: 'ok' | 'error' | 'checking';
  detail: string;
  latencyMs?: number;
};

async function checkSupabase(): Promise<CheckResult> {
  const start = Date.now();
  try {
    const { count, error } = await supabase
      .from('cards')
      .select('*', { count: 'exact', head: true });

    const ms = Date.now() - start;
    if (error) throw error;
    return { name: 'Supabase DB', status: 'ok', detail: `${count ?? 0} cards in catalog`, latencyMs: ms };
  } catch (e: any) {
    return { name: 'Supabase DB', status: 'error', detail: e.message ?? 'Connection failed' };
  }
}

async function checkBenefits(): Promise<CheckResult> {
  try {
    const { count, error } = await supabase
      .from('benefits')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return { name: 'Benefits Table', status: 'ok', detail: `${count ?? 0} benefit definitions` };
  } catch (e: any) {
    return { name: 'Benefits Table', status: 'error', detail: e.message ?? 'Query failed' };
  }
}

async function checkAuth(): Promise<CheckResult> {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return {
      name: 'Auth Session',
      status: data.session ? 'ok' : 'error',
      detail: data.session ? `Signed in as ${data.session.user.email}` : 'No active session',
    };
  } catch (e: any) {
    return { name: 'Auth Session', status: 'error', detail: e.message ?? 'Auth check failed' };
  }
}

export default function SystemHealth() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const ready = useAdminGuard();

  const [checks, setChecks] = useState<CheckResult[]>([
    { name: 'Supabase DB', status: 'checking', detail: '…' },
    { name: 'Benefits Table', status: 'checking', detail: '…' },
    { name: 'Auth Session', status: 'checking', detail: '…' },
  ]);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const runChecks = async () => {
    setChecks((prev) => prev.map((c) => ({ ...c, status: 'checking' as const, detail: '…' })));
    const results = await Promise.all([checkSupabase(), checkBenefits(), checkAuth()]);
    setChecks(results);
    setLastChecked(new Date());
  };

  useEffect(() => {
    if (ready) runChecks();
  }, [ready]);

  const allOk = checks.every((c) => c.status === 'ok');

  if (!ready) return <View style={[styles.container, { paddingTop: insets.top }]} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
        <Text style={styles.title}>System Health</Text>
        <Pressable onPress={runChecks} style={styles.refreshBtn}>
          <RefreshCw size={16} color={theme.colors.textSecondary} strokeWidth={1.75} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Overall status */}
        <CardSurface style={StyleSheet.flatten([styles.statusCard, allOk ? styles.statusOk : styles.statusError]) as ViewStyle}>
          <View style={styles.statusRow}>
            {allOk ? (
              <CheckCircle2 size={20} color={theme.colors.success} strokeWidth={1.75} />
            ) : (
              <XCircle size={20} color={theme.colors.coral} strokeWidth={1.75} />
            )}
            <Text style={[styles.statusLabel, allOk ? styles.statusOkLabel : styles.statusErrLabel]}>
              {allOk ? 'All systems operational' : 'Issues detected'}
            </Text>
          </View>
          {lastChecked && (
            <Text style={styles.lastChecked}>
              Last checked: {lastChecked.toLocaleTimeString()}
            </Text>
          )}
        </CardSurface>

        {/* Individual checks */}
        {checks.map((check) => (
          <CardSurface key={check.name} style={styles.checkCard}>
            <View style={styles.checkRow}>
              <View style={styles.checkInfo}>
                <Text style={styles.checkName}>{check.name}</Text>
                <Text style={styles.checkDetail}>{check.detail}</Text>
                {check.latencyMs != null && (
                  <Text style={styles.latency}>{check.latencyMs}ms</Text>
                )}
              </View>
              <View style={styles.checkStatus}>
                {check.status === 'checking' ? (
                  <ActivityIndicator size="small" color={theme.colors.textMuted} />
                ) : check.status === 'ok' ? (
                  <CheckCircle2 size={18} color={theme.colors.success} strokeWidth={1.75} />
                ) : (
                  <XCircle size={18} color={theme.colors.coral} strokeWidth={1.75} />
                )}
              </View>
            </View>
          </CardSurface>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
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
  statusCard: { marginBottom: 16, paddingVertical: 16, paddingHorizontal: 18 },
  statusOk: { borderColor: theme.colors.successBorder, backgroundColor: theme.colors.successBg },
  statusError: { borderColor: theme.colors.coralBorder, backgroundColor: theme.colors.coralBg },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusLabel: { fontSize: 15, fontWeight: '700' },
  statusOkLabel: { color: theme.colors.success },
  statusErrLabel: { color: theme.colors.coral },
  lastChecked: { fontSize: 11, color: theme.colors.textMuted, marginTop: 8 },
  checkCard: { marginBottom: 8, paddingVertical: 14, paddingHorizontal: 16 },
  checkRow: { flexDirection: 'row', alignItems: 'center' },
  checkInfo: { flex: 1 },
  checkName: { fontSize: 14, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 3 },
  checkDetail: { fontSize: 12, color: theme.colors.textSecondary },
  latency: { fontSize: 11, color: theme.colors.textMuted, marginTop: 2 },
  checkStatus: { width: 28, alignItems: 'center' },
});
