import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { theme } from '@/lib/theme';

type AmountSize = 'sm' | 'md' | 'lg' | 'xl' | 'hero';
type AmountColor = 'gold' | 'white' | 'coral' | 'success' | 'muted';

interface MonoAmountProps {
  value: number;
  size?: AmountSize;
  color?: AmountColor;
  animate?: boolean; // count-up on mount
  prefix?: string;
}

export function MonoAmount({
  value,
  size = 'md',
  color = 'gold',
  animate = false,
  prefix = '$',
}: MonoAmountProps) {
  const animated = useRef(new Animated.Value(animate ? 0 : value)).current;
  const displayValue = useRef(value);

  useEffect(() => {
    if (!animate) return;
    Animated.timing(animated, {
      toValue: value,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [value, animate, animated]);

  const fontSizeMap: Record<AmountSize, number> = {
    sm: 13,
    md: 17,
    lg: 22,
    xl: 32,
    hero: 48,
  };

  const colorMap: Record<AmountColor, string> = {
    gold: theme.colors.gold,
    white: theme.colors.textPrimary,
    coral: theme.colors.coral,
    success: theme.colors.success,
    muted: theme.colors.textMuted,
  };

  if (animate) {
    return (
      <Animated.Text
        style={[
          styles.mono,
          {
            fontSize: fontSizeMap[size],
            color: colorMap[color],
          },
        ]}
      >
        {animated.interpolate({
          inputRange: [0, value],
          outputRange: [`${prefix}0`, `${prefix}${value.toLocaleString()}`],
        })}
      </Animated.Text>
    );
  }

  return (
    <Text
      style={[
        styles.mono,
        {
          fontSize: fontSizeMap[size],
          color: colorMap[color],
        },
      ]}
    >
      {prefix}{value.toLocaleString()}
    </Text>
  );
}

const styles = StyleSheet.create({
  mono: {
    fontFamily: undefined,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
});
