import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { theme } from '@/lib/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = theme.radius.chip,
  style,
}: SkeletonProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 700 }),
        withTiming(0.3, { duration: 700 }),
      ),
      -1,
      false,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width: width as number, height, borderRadius },
        animatedStyle,
        style,
      ]}
    />
  );
}

// Pre-built skeleton layouts for common screens
export function CardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton width={120} height={12} style={styles.mb8} />
      <Skeleton width="80%" height={28} style={styles.mb16} />
      <Skeleton width="60%" height={12} />
    </View>
  );
}

export function BenefitRowSkeleton() {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Skeleton width={36} height={36} borderRadius={theme.radius.chip} style={styles.mb8} />
      </View>
      <View style={styles.rowRight}>
        <Skeleton width={160} height={12} style={styles.mb8} />
        <Skeleton width={80} height={10} />
      </View>
      <Skeleton width={48} height={12} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: theme.colors.border,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.card,
    marginBottom: theme.spacing.stack,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    gap: 12,
  },
  rowLeft: {
    width: 36,
  },
  rowRight: {
    flex: 1,
  },
  mb8: { marginBottom: 8 },
  mb16: { marginBottom: 16 },
});
