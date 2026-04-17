import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShieldCheck, CreditCard, HeartPulse, Users } from 'lucide-react-native';
import { CardSurface } from '@/components/CardSurface';
import { theme } from '@/lib/theme';
import { useAdminGuard } from '@/lib/useAdminGuard';

const SECTIONS = [
  {
    label: 'Card Catalog',
    desc: 'Add, edit, and deactivate cards — manage benefits per card',
    icon: CreditCard,
    href: '/admin/card-catalog',
    color: theme.colors.gold,
  },
  {
    label: 'System Health',
    desc: 'Live connection status and data counts',
    icon: HeartPulse,
    href: '/admin/health',
    color: theme.colors.success,
  },
  {
    label: 'User Overview',
    desc: 'Total users, saved cards, and active reminders',
    icon: Users,
    href: '/admin/users',
    color: theme.colors.textSecondary,
  },
] as const;

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const ready = useAdminGuard();

  if (!ready) return <View style={[styles.container, { paddingTop: insets.top }]} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <ShieldCheck size={22} color={theme.colors.gold} strokeWidth={1.75} />
          </View>
          <View>
            <Text style={styles.title}>Admin Panel</Text>
            <Text style={styles.sub}>PerksVault internal tools</Text>
          </View>
        </View>

        {SECTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <CardSurface
              key={item.label}
              style={styles.card}
              onPress={() => router.push(item.href as any)}
            >
              <View style={styles.row}>
                <View style={[styles.iconBadge, { backgroundColor: `${item.color}18` }]}>
                  <Icon size={18} color={item.color} strokeWidth={1.75} />
                </View>
                <View style={styles.textBlock}>
                  <Text style={styles.cardTitle}>{item.label}</Text>
                  <Text style={styles.cardDesc}>{item.desc}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </View>
            </CardSurface>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  scroll: { paddingHorizontal: theme.spacing.screen, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 28 },
  iconWrap: {
    width: 48, height: 48, borderRadius: theme.radius.button,
    backgroundColor: theme.colors.goldBg, borderWidth: 1,
    borderColor: theme.colors.goldBorder, alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 22, fontWeight: '800', color: theme.colors.textPrimary, letterSpacing: -0.3 },
  sub: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  card: { marginBottom: theme.spacing.stack },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBadge: { width: 38, height: 38, borderRadius: theme.radius.button, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  textBlock: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 3 },
  cardDesc: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18 },
  chevron: { fontSize: 22, color: theme.colors.textMuted, lineHeight: 24 },
});
