import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mail, ArrowLeft } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { theme } from '@/lib/theme';

const RESEND_COOLDOWN = 60; // seconds

export default function CheckEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setResending(true);
    try {
      const redirectTo =
        Platform.OS === 'web'
          ? process.env.EXPO_PUBLIC_APP_URL ?? 'http://localhost:8081'
          : Linking.createURL('/');

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo },
      });
      if (error) throw error;
      setCooldown(RESEND_COOLDOWN);
    } catch (err: any) {
      Alert.alert('Could not resend', err.message ?? 'Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
      ]}
    >
      {/* Back */}
      <Pressable style={styles.back} onPress={() => router.back()}>
        <ArrowLeft size={20} color={theme.colors.textSecondary} />
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>

      {/* Icon */}
      <View style={styles.iconWrap}>
        <Mail size={40} color={theme.colors.gold} strokeWidth={1.5} />
      </View>

      {/* Copy */}
      <Text style={styles.headline}>Check your inbox.</Text>
      <Text style={styles.body}>
        We sent a sign-in link to{' '}
        <Text style={styles.emailHighlight}>{email}</Text>.{'\n'}
        Tap it to sign in. You can close this screen.
      </Text>

      {/* Resend */}
      <View style={styles.resendSection}>
        <Text style={styles.resendHint}>Didn't get it? Check your spam folder first.</Text>
        <Button
          label={
            cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'
          }
          onPress={handleResend}
          variant="ghost"
          loading={resending}
          disabled={cooldown > 0}
          style={styles.resendButton}
        />
      </View>

      {/* Different email */}
      <Pressable onPress={() => router.replace('/(auth)/login')}>
        <Text style={styles.differentEmail}>Use a different email</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg,
    paddingHorizontal: theme.spacing.screen,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 60,
    alignSelf: 'flex-start',
  },
  backLabel: {
    fontSize: 15,
    color: theme.colors.textSecondary,
  },
  iconWrap: {
    width: 72,
    height: 72,
    backgroundColor: theme.colors.goldBg,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  headline: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    letterSpacing: -0.8,
    marginBottom: 16,
  },
  body: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    lineHeight: 26,
    marginBottom: 48,
  },
  emailHighlight: {
    color: theme.colors.textPrimary,
    fontWeight: '600',
  },
  resendSection: {
    marginBottom: 24,
  },
  resendHint: {
    fontSize: 13,
    color: theme.colors.textMuted,
    marginBottom: 8,
  },
  resendButton: {
    alignSelf: 'flex-start',
    height: 36,
    paddingHorizontal: 0,
  },
  differentEmail: {
    fontSize: 14,
    color: theme.colors.textMuted,
    textDecorationLine: 'underline',
  },
});
