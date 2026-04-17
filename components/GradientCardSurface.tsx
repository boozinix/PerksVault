import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
} from 'react-native-reanimated';
import { GradientKey, getGradient, radius, spacing } from '@/lib/theme';

interface GradientCardSurfaceProps {
  children: React.ReactNode;
  gradientKey?: GradientKey | string;
  style?: ViewStyle;
  onPress?: () => void;
  padded?: boolean;
}

export function GradientCardSurface({
  children,
  gradientKey = 'default',
  style,
  onPress,
  padded = true,
}: GradientCardSurfaceProps) {
  const scale = useSharedValue(1);
  const gradColors = getGradient(gradientKey);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const inner = (
    <LinearGradient
      colors={[...gradColors] as [string, string, ...string[]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, padded && styles.padded, style]}
    >
      {children}
    </LinearGradient>
  );

  if (!onPress) return inner;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 20, stiffness: 200 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 20, stiffness: 200 }); }}
      >
        {inner}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.card,
  },
});
