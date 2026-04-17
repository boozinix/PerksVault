import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '@/lib/theme';

type ChipVariant = 'coral' | 'success' | 'warning' | 'gold' | 'pro' | 'neutral';

interface ChipProps {
  label: string;
  variant?: ChipVariant;
  style?: ViewStyle;
}

export function Chip({ label, variant = 'neutral', style }: ChipProps) {
  return (
    <View style={[styles.base, styles[variant], style]}>
      <Text style={[styles.label, styles[`${variant}Text` as keyof typeof styles]]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.chip,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },

  // Variants
  coral: {
    backgroundColor: theme.colors.coralBg,
    borderColor: theme.colors.coralBorder,
  },
  coralText: { color: theme.colors.coral },

  success: {
    backgroundColor: theme.colors.successBg,
    borderColor: theme.colors.successBorder,
  },
  successText: { color: theme.colors.success },

  warning: {
    backgroundColor: theme.colors.warningBg,
    borderColor: theme.colors.warningBorder,
  },
  warningText: { color: theme.colors.warning },

  gold: {
    backgroundColor: theme.colors.goldBg,
    borderColor: theme.colors.goldBorder,
  },
  goldText: { color: theme.colors.gold },

  pro: {
    backgroundColor: '#F5F3FF',
    borderColor: 'rgba(124,58,237,0.3)',
  },
  proText: { color: '#7C3AED' },

  neutral: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
  },
  neutralText: { color: theme.colors.textSecondary },
});
