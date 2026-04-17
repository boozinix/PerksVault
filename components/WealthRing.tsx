import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors, fontSerif, fontSans } from '@/lib/theme';

type Segment = {
  label: string;
  value: number;
  color: string;
};

interface WealthRingProps {
  total: number;
  segments: Segment[];
  size?: number;
}

const STROKE = 18;
const GAP = 2; // degrees between segments

export function WealthRing({ total, segments, size = 160 }: WealthRingProps) {
  const radius = (size - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;

  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [total]);

  if (total === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={cx} cy={cy} r={radius}
            stroke={colors.border} strokeWidth={STROKE}
            fill="none"
          />
        </Svg>
        <View style={styles.center}>
          <Text style={styles.label}>CAPTURED</Text>
          <Text style={styles.amount}>$0</Text>
        </View>
      </View>
    );
  }

  // Build arc segments
  let currentAngle = -90; // start at top
  const arcs: { segment: Segment; startAngle: number; sweepAngle: number }[] = [];

  for (const seg of segments) {
    if (seg.value <= 0) continue;
    const sweep = (seg.value / total) * 360 - GAP;
    arcs.push({ segment: seg, startAngle: currentAngle, sweepAngle: Math.max(sweep, 0) });
    currentAngle += sweep + GAP;
  }

  function describeArc(startAngle: number, sweepAngle: number) {
    const start = polarToCartesian(cx, cy, radius, startAngle);
    const end = polarToCartesian(cx, cy, radius, startAngle + sweepAngle);
    const largeArc = sweepAngle > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  }

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          {/* Track */}
          <Circle
            cx={cx} cy={cy} r={radius}
            stroke={colors.border} strokeWidth={STROKE}
            fill="none"
          />
          {/* Segments */}
          <G>
            {arcs.map(({ segment, startAngle, sweepAngle }, i) => (
              <Circle
                key={i}
                cx={cx} cy={cy} r={radius}
                stroke={segment.color}
                strokeWidth={STROKE}
                fill="none"
                strokeDasharray={`${(sweepAngle / 360) * circumference} ${circumference}`}
                strokeDashoffset={circumference * (1 - (startAngle + 90) / 360)}
                strokeLinecap="butt"
                transform={`rotate(${startAngle + 90}, ${cx}, ${cy})`}
              />
            ))}
          </G>
        </Svg>

        {/* Center text */}
        <View style={styles.center}>
          <Text style={styles.label}>CAPTURED</Text>
          <Text style={styles.amount}>${total.toLocaleString()}</Text>
          <Text style={styles.sublabel}>per year</Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {segments.filter(s => s.value > 0).map((seg, i) => (
          <View key={i} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.legendLabel}>{seg.label}</Text>
              <Text style={styles.legendValue}>${seg.value.toLocaleString()}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 24 },
  container: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
  label: { fontFamily: fontSans.medium, fontSize: 9, color: colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
  amount: { fontFamily: fontSerif.bold, fontSize: 30, color: colors.text, letterSpacing: -1 },
  sublabel: { fontFamily: fontSans.regular, fontSize: 10, color: colors.muted, marginTop: 1 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', paddingHorizontal: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 120 },
  legendDot: { width: 8, height: 8, borderRadius: 4, marginTop: 2 },
  legendLabel: { fontFamily: fontSans.regular, fontSize: 11, color: colors.muted },
  legendValue: { fontFamily: fontSerif.semiBold, fontSize: 13, color: colors.text },
});
