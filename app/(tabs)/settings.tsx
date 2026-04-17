import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Alert, Platform, Switch, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { LogOut, User, Bell, BellOff, Zap, ChevronRight, Download } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { colors, spacing, radius, fontSerif, fontSans } from '@/lib/theme';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  cancelAllReminderNotifications,
} from '@/utils/notifications';
import { getSubscription, createCheckoutSession, type SubscriptionState } from '@/lib/subscription';
import { exportCalendar } from '@/utils/icsExport';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [notifStatus, setNotifStatus] = useState<string>('undetermined');
  const [notifLoading, setNotifLoading] = useState(false);
  const [cardCount, setCardCount] = useState(0);
  const [sub, setSub] = useState<SubscriptionState | null>(null);
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const loadData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (user?.email) setEmail(user.email);

    const [status, subscription, cards] = await Promise.all([
      getNotificationPermissionStatus(),
      getSubscription(),
      supabase.from('user_cards').select('id', { count: 'exact', head: true }).eq('user_id', user?.id ?? ''),
    ]);

    setNotifStatus(status);
    setSub(subscription);
    setCardCount(cards.count ?? 0);
  }, []);

  const handleUpgrade = async () => {
    setUpgradeLoading(true);
    const url = await createCheckoutSession();
    setUpgradeLoading(false);
    if (url) await Linking.openURL(url);
  };

  const handleExport = async () => {
    setExportLoading(true);
    const { success, error } = await exportCalendar();
    setExportLoading(false);
    if (!success) Alert.alert('Export failed', error ?? 'Unknown error');
  };

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleNotifToggle = async () => {
    if (notifStatus === 'granted') {
      if (Platform.OS === 'web') {
        Alert.alert('Notifications', 'Manage notification permissions in your browser settings.');
        return;
      }
      Alert.alert(
        'Turn off notifications',
        'This will cancel all scheduled benefit reminders. You can turn them back on anytime.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Turn off',
            style: 'destructive',
            onPress: async () => {
              setNotifLoading(true);
              await cancelAllReminderNotifications();
              setNotifStatus('denied');
              setNotifLoading(false);
            },
          },
        ]
      );
    } else {
      setNotifLoading(true);
      const granted = await requestNotificationPermission();
      setNotifStatus(granted ? 'granted' : 'denied');
      if (!granted) {
        Alert.alert(
          'Permission required',
          Platform.OS === 'ios'
            ? 'Go to Settings → Rewards Tracker → Notifications to enable.'
            : 'Go to App Settings → Notifications to enable.',
          [{ text: 'OK' }]
        );
      }
      setNotifLoading(false);
    }
  };

  const handleSignOut = () => {
    const doSignOut = () => supabase.auth.signOut();
    if (Platform.OS === 'web') {
      if (confirm('Sign out?')) doSignOut();
    } else {
      Alert.alert('Sign out', 'Sign out of Rewards Tracker?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: doSignOut },
      ]);
    }
  };

  const notifEnabled = notifStatus === 'granted';
  const notifUnavailable = notifStatus === 'unavailable';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.titleItalic}>& Preferences</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Account */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <User size={16} color={colors.gold} strokeWidth={1.75} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Signed in as</Text>
              <Text style={styles.rowValue} numberOfLines={1}>{email || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Plan */}
        <Text style={styles.sectionLabel}>PLAN</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Zap size={16} color={sub?.plan === 'pro' ? colors.gold : colors.muted} strokeWidth={1.75} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowValue}>
                {sub?.plan === 'pro' ? 'Curator Pro' : 'Free plan'}
              </Text>
              <Text style={styles.rowLabel}>
                {sub?.plan === 'pro'
                  ? sub.cancelAtPeriodEnd
                    ? 'Cancels at end of period'
                    : `Active · ${cardCount} cards tracked`
                  : `${cardCount} of 3 cards used · Upgrade for unlimited`}
              </Text>
            </View>
            {sub?.plan !== 'pro' && (
              <Pressable
                style={styles.upgradePill}
                onPress={handleUpgrade}
                disabled={upgradeLoading}
              >
                <Text style={styles.upgradePillLabel}>
                  {upgradeLoading ? '…' : 'Upgrade'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Notifications */}
        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              {notifEnabled
                ? <Bell size={16} color={colors.gold} strokeWidth={1.75} />
                : <BellOff size={16} color={colors.muted} strokeWidth={1.75} />
              }
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowValue}>Push notifications</Text>
              <Text style={styles.rowLabel}>
                {notifUnavailable
                  ? 'Not available on web'
                  : notifEnabled
                  ? 'Reminders will alert you before benefits expire'
                  : 'Enable to get alerted before benefits expire'}
              </Text>
            </View>
            {!notifUnavailable && (
              <Switch
                value={notifEnabled}
                onValueChange={handleNotifToggle}
                disabled={notifLoading}
                trackColor={{ false: colors.border, true: '#D97706' }}
                thumbColor={notifEnabled ? colors.gold : colors.muted}
              />
            )}
          </View>
        </View>

        {/* Data export */}
        <Text style={styles.sectionLabel}>DATA</Text>
        <View style={styles.card}>
          <Pressable
            style={styles.row}
            onPress={sub?.plan === 'pro' ? handleExport : handleUpgrade}
            disabled={exportLoading}
          >
            <View style={styles.iconWrap}>
              <Download size={16} color={colors.muted} strokeWidth={1.75} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowValue}>Export calendar (ICS)</Text>
              <Text style={styles.rowLabel}>
                {sub?.plan === 'pro'
                  ? exportLoading ? 'Exporting…' : 'Download all reminders as a calendar file'
                  : 'Pro feature — upgrade to export'}
              </Text>
            </View>
            <ChevronRight size={14} color={colors.border} strokeWidth={1.75} />
          </Pressable>
        </View>

        {/* Sign out */}
        <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
          <LogOut size={16} color={colors.urgent} strokeWidth={1.75} />
          <Text style={styles.signOutLabel}>Sign out</Text>
        </Pressable>

        {/* Version / branding */}
        <View style={styles.branding}>
          <View style={styles.brandingLine} />
          <Text style={styles.brandingText}>
            "Wealth is not about having it all. It's about knowing exactly what you have."
          </Text>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.screen, paddingBottom: 8 },
  title: { fontFamily: fontSerif.bold, fontSize: 28, color: colors.text, letterSpacing: -0.5 },
  titleItalic: { fontFamily: fontSerif.italic, fontSize: 28, color: colors.text, letterSpacing: -0.5, marginBottom: 8 },
  scroll: { paddingHorizontal: spacing.screen, paddingTop: 4 },
  sectionLabel: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 0.8, marginBottom: 8, marginTop: 20,
  },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  iconWrap: {
    width: 36, height: 36, borderRadius: radius.sm,
    backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  rowLabel: { fontFamily: fontSans.regular, fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 2 },
  rowValue: { fontFamily: fontSans.medium, fontSize: 14, color: colors.text },
  upgradePill: {
    backgroundColor: colors.text, paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.full,
  },
  upgradePillLabel: { fontFamily: fontSans.medium, fontSize: 11, color: '#fff', letterSpacing: 0.3 },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginTop: 28, paddingVertical: 15, borderRadius: radius.sm,
    borderWidth: 1, borderColor: '#FECACA', backgroundColor: '#FFF1EE',
  },
  signOutLabel: { fontFamily: fontSans.medium, fontSize: 13, color: colors.urgent },
  branding: { flexDirection: 'row', gap: 14, marginTop: 32 },
  brandingLine: { width: 2, backgroundColor: colors.gold, borderRadius: 1 },
  brandingText: { fontFamily: fontSerif.italic, fontSize: 13, color: colors.muted, lineHeight: 20, flex: 1 },
});
