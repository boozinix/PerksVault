import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Platform } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { LayoutGrid, Star, CalendarDays, Settings, Smartphone, Monitor } from 'lucide-react-native';
import { colors, fontSerif, fontSans, radius } from '@/lib/theme';
import { useBreakpointOverride } from '@/lib/breakpointContext';

const NAV_ITEMS = [
  { key: 'index',    label: 'Portfolio', icon: LayoutGrid,   route: '/(tabs)/' },
  { key: 'benefits', label: 'Benefits',  icon: Star,         route: '/(tabs)/benefits' },
  { key: 'calendar', label: 'Calendar',  icon: CalendarDays, route: '/(tabs)/calendar' },
  { key: 'settings', label: 'Settings',  icon: Settings,     route: '/(tabs)/settings' },
];

function isRouteActive(key: string, segments: string[]) {
  const last = segments[segments.length - 1];
  if (key === 'index') return last === 'index' || last === '(tabs)' || last === undefined;
  return last === key;
}

export function DesktopShell({ userName = 'Z' }: { userName?: string }) {
  const router = useRouter();
  const segments = useSegments();
  const { override, setOverride } = useBreakpointOverride();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  return (
    <View style={styles.shell}>
      {/* ─── Sidebar ─── */}
      <View style={styles.sidebar}>
        {/* Logo */}
        <View style={styles.logoBlock}>
          <Text style={styles.logoTitle}>Rewards Tracker</Text>
          <Text style={styles.logoSub}>THE EDITORIAL CURATOR</Text>
        </View>

        {/* Nav items */}
        <View style={styles.nav}>
          {NAV_ITEMS.map(item => {
            const active = isRouteActive(item.key, segments);
            const hovered = hoveredKey === item.key;
            const Icon = item.icon;
            return (
              <Pressable
                key={item.key}
                style={[
                  styles.navItem,
                  active && styles.navItemActive,
                  !active && hovered && styles.navItemHovered,
                ]}
                onPress={() => router.push(item.route as any)}
                // @ts-ignore — web only hover events
                onMouseEnter={() => setHoveredKey(item.key)}
                onMouseLeave={() => setHoveredKey(null)}
              >
                {active && <View style={styles.navActiveBorder} />}
                <Icon
                  size={15}
                  color={active ? colors.text : colors.muted}
                  strokeWidth={active ? 2 : 1.75}
                />
                <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Spacer */}
        <View style={{ flex: 1 }} />

        {/* User chip */}
        <View style={styles.userChip}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>
              {userName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName} numberOfLines={1}>{userName}</Text>
            <Text style={styles.userTier}>Elite Member</Text>
          </View>
        </View>

        {/* Dev view toggle (web only) */}
        {Platform.OS === 'web' && (
          <Pressable
            style={styles.viewToggle}
            onPress={() => setOverride(override === 'mobile' ? 'auto' : 'mobile')}
          >
            {override === 'mobile'
              ? <Monitor size={13} color={colors.muted} strokeWidth={1.75} />
              : <Smartphone size={13} color={colors.muted} strokeWidth={1.75} />
            }
            <Text style={styles.viewToggleLabel}>
              {override === 'mobile' ? 'Desktop view' : 'Mobile view'}
            </Text>
          </Pressable>
        )}
      </View>

      {/* ─── Main content ─── */}
      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.mainContent}
        showsVerticalScrollIndicator={false}
      >
        <Slot />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.bg,
  },

  // ─── Sidebar ───
  sidebar: {
    width: 240,
    backgroundColor: colors.sidebar,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 32,
    // Sticky on web
    // @ts-ignore
    position: 'sticky',
    top: 0,
    // @ts-ignore web
    height: '100vh',
    overflow: 'hidden',
  },

  logoBlock: { marginBottom: 36 },
  logoTitle: {
    fontFamily: fontSerif.bold, fontSize: 18, color: colors.text, letterSpacing: -0.3,
  },
  logoSub: {
    fontFamily: fontSans.medium, fontSize: 9, color: colors.muted,
    letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 3,
  },

  nav: { gap: 4 },
  navItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: radius.sm,
    position: 'relative', overflow: 'hidden',
  },
  navItemActive: {
    backgroundColor: colors.surface,
    // @ts-ignore web shadow
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  navItemHovered: { backgroundColor: colors.border },
  navActiveBorder: {
    position: 'absolute', left: 0, top: 4, bottom: 4,
    width: 3, backgroundColor: colors.gold, borderRadius: 2,
  },
  navLabel: {
    fontFamily: fontSerif.regular, fontSize: 14, color: colors.muted,
  },
  navLabelActive: { color: colors.text },

  userChip: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, padding: 10, marginBottom: 8,
  },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.goldBg, alignItems: 'center', justifyContent: 'center',
  },
  avatarInitial: { fontFamily: fontSerif.bold, fontSize: 14, color: colors.gold },
  userName: { fontFamily: fontSans.medium, fontSize: 13, color: colors.text },
  userTier: { fontFamily: fontSans.regular, fontSize: 10, color: colors.muted, marginTop: 1 },

  viewToggle: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 4,
  },
  viewToggleLabel: { fontFamily: fontSans.regular, fontSize: 11, color: colors.muted },

  // ─── Main ───
  main: { flex: 1 },
  mainContent: { minHeight: '100%' },
});
