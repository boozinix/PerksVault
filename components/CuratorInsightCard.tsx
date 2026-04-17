import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontSerif, fontSans, radius, spacing } from '@/lib/theme';

interface Props {
  heading: string;
  body: string;
  ctaLabel?: string;
  onCta?: () => void;
}

export function CuratorInsightCard({ heading, body, ctaLabel = 'EXECUTE STRATEGY', onCta }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>THE CURATOR'S INSIGHT</Text>
      <Text style={styles.heading}>{heading}</Text>
      <Text style={styles.body}>{body}</Text>
      {onCta && (
        <Pressable style={styles.cta} onPress={onCta}>
          <Text style={styles.ctaLabel}>{ctaLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.text,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  eyebrow: {
    fontFamily: fontSans.medium, fontSize: 10,
    color: 'rgba(255,255,255,0.45)', letterSpacing: 1,
    textTransform: 'uppercase', marginBottom: 10,
  },
  heading: {
    fontFamily: fontSerif.boldItalic, fontSize: 20,
    color: '#FFFFFF', lineHeight: 27, marginBottom: 10,
  },
  body: {
    fontFamily: fontSans.regular, fontSize: 13,
    color: 'rgba(255,255,255,0.65)', lineHeight: 19, marginBottom: 20,
  },
  cta: {
    backgroundColor: colors.gold,
    borderRadius: radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ctaLabel: {
    fontFamily: fontSans.medium, fontSize: 11,
    color: '#FFFFFF', letterSpacing: 0.8,
  },
});
