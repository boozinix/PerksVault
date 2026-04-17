import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { LayoutGrid, Star, CalendarDays, Settings } from 'lucide-react-native';
import { colors, fontSans } from '@/lib/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopShell } from '@/components/DesktopShell';

function MobileTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: 'rgba(250,250,249,0.92)',
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontFamily: fontSans.medium,
          fontSize: 9,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Portfolio',
          tabBarIcon: ({ color, size }) => (
            <LayoutGrid size={size - 2} color={color} strokeWidth={1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="benefits"
        options={{
          title: 'Benefits',
          tabBarIcon: ({ color, size }) => (
            <Star size={size - 2} color={color} strokeWidth={1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays size={size - 2} color={color} strokeWidth={1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Settings size={size - 2} color={color} strokeWidth={1.75} />
          ),
        }}
      />
      {/* Hidden — accessible via router only */}
      <Tabs.Screen name="cards" options={{ href: null }} />
      <Tabs.Screen name="concierge" options={{ href: null }} />
    </Tabs>
  );
}

export default function TabsLayout() {
  const { isDesktop } = useBreakpoint();

  if (isDesktop) {
    return <DesktopShell />;
  }

  return <MobileTabs />;
}
