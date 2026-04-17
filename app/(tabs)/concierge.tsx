import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessageSquare } from 'lucide-react-native';
import { colors, spacing, radius, fontSerif, fontSans } from '@/lib/theme';

export default function ConciergeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Concierge</Text>
        <Text style={styles.subtitle}>Your personal benefits advisor</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Coming soon state */}
        <View style={styles.comingSoon}>
          <View style={styles.iconWrap}>
            <MessageSquare size={32} color={colors.gold} strokeWidth={1.5} />
          </View>
          <Text style={styles.comingSoonTitle}>Coming soon</Text>
          <Text style={styles.comingSoonBody}>
            The Concierge will analyze your credit card portfolio and surface personalized strategies — helping you maximize every dollar.
          </Text>
        </View>

        {/* Curator insight preview */}
        <View style={styles.darkCard}>
          <Text style={styles.darkCardEyebrow}>THE CURATOR'S INSIGHT</Text>
          <Text style={styles.darkCardHeading}>
            "The disciplined collector captures every benefit before it vanishes."
          </Text>
          <Text style={styles.darkCardBody}>
            On average, cardholders leave 34% of their annual credit card value unclaimed. The Concierge will ensure you're not one of them.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.screen, paddingBottom: 24 },
  title: {
    fontFamily: fontSerif.bold,
    fontSize: 32,
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  subtitle: { fontFamily: fontSans.regular, fontSize: 13, color: colors.muted },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: 60 },
  comingSoon: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 28,
    alignItems: 'center',
    marginBottom: 20,
  },
  iconWrap: {
    width: 64, height: 64, borderRadius: radius.full,
    backgroundColor: colors.goldBg,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  comingSoonTitle: {
    fontFamily: fontSerif.bold,
    fontSize: 22,
    color: colors.text,
    marginBottom: 10,
  },
  comingSoonBody: {
    fontFamily: fontSans.regular,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 21,
  },
  darkCard: {
    backgroundColor: colors.text,
    borderRadius: radius.lg,
    padding: 24,
    gap: 10,
  },
  darkCardEyebrow: {
    fontFamily: fontSans.medium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  darkCardHeading: {
    fontFamily: fontSerif.italic,
    fontSize: 18,
    color: '#fff',
    lineHeight: 26,
  },
  darkCardBody: {
    fontFamily: fontSans.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 19,
  },
});
