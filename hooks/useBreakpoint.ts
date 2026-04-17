import { useWindowDimensions, Platform } from 'react-native';
import { useBreakpointOverride } from '@/lib/breakpointContext';

export const DESKTOP_BREAKPOINT = 768;

export function useBreakpoint() {
  const { width } = useWindowDimensions();
  const { override } = useBreakpointOverride();

  // Native platforms are always mobile
  if (Platform.OS !== 'web') return { isDesktop: false };

  if (override === 'mobile') return { isDesktop: false };
  if (override === 'desktop') return { isDesktop: true };
  return { isDesktop: width >= DESKTOP_BREAKPOINT };
}
