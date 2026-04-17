/**
 * Typography.tsx
 * Typed text components using the design system fonts.
 * DisplayText → Playfair Display
 * BodyText → Inter
 */

import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { colors, fontSerif, fontSans } from '@/lib/theme';

interface TextProps {
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  color?: string;
}

/** Playfair Display — hero values, section headings */
export function Display({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.display, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

/** Playfair Display italic — editorial headings */
export function DisplayItalic({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.displayItalic, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

/** Playfair Display semi-bold — card titles, section names */
export function Heading({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.heading, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

/** Dollar amounts — Playfair Display bold, gold */
export function Value({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.value, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

/** Inter medium — body text */
export function Body({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.body, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

/** Inter regular — captions, labels */
export function Caption({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.caption, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

/** Uppercase label — 10px Inter medium, letter-spaced */
export function Label({ children, style, numberOfLines, color }: TextProps) {
  return (
    <Text
      style={[styles.label, color ? { color } : undefined, style]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  display: {
    fontFamily: fontSerif.bold,
    fontSize: 32,
    color: colors.text,
    letterSpacing: -0.5,
  },
  displayItalic: {
    fontFamily: fontSerif.italic,
    fontSize: 26,
    color: colors.text,
    letterSpacing: -0.3,
  },
  heading: {
    fontFamily: fontSerif.semiBold,
    fontSize: 18,
    color: colors.text,
    letterSpacing: -0.2,
  },
  value: {
    fontFamily: fontSerif.bold,
    fontSize: 44,
    color: colors.gold,
    letterSpacing: -1,
  },
  body: {
    fontFamily: fontSans.medium,
    fontSize: 14,
    color: colors.text,
    lineHeight: 21,
  },
  caption: {
    fontFamily: fontSans.regular,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  label: {
    fontFamily: fontSans.medium,
    fontSize: 10,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
