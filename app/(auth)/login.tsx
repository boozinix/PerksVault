import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { colors, spacing, radius, fontSerif, fontSans } from '@/lib/theme';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendLink = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      Alert.alert('Check your email', 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const redirectTo =
        Platform.OS === 'web'
          ? process.env.EXPO_PUBLIC_APP_URL ?? 'http://localhost:8081'
          : Linking.createURL('/');

      const { error } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: redirectTo },
      });

      if (error) throw error;

      router.push({ pathname: '/(auth)/check-email', params: { email: trimmed } });
    } catch (err: any) {
      Alert.alert('Something went wrong', err.message ?? 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand mark */}
        <View style={styles.brandBlock}>
          <View style={styles.goldRule} />
          <Text style={styles.brandName}>Rewards Tracker</Text>
          <Text style={styles.brandTagline}>THE EDITORIAL CURATOR</Text>
        </View>

        {/* Hero copy — editorial, not generic */}
        <View style={styles.heroSection}>
          <Text style={styles.headline}>
            Your cards carry{'\n'}privileges.{'\n'}
            <Text style={styles.headlineItalic}>We ensure you{'\n'}collect them.</Text>
          </Text>
        </View>

        {/* Value prop — one line, not a paragraph */}
        <Text style={styles.subline}>
          Track every credit, catch every expiry, capture every dollar.
        </Text>

        {/* Auth form */}
        <View style={styles.form}>
          <Text style={styles.inputLabel}>YOUR EMAIL</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="name@company.com"
            placeholderTextColor={colors.border}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="go"
            onSubmitEditing={handleSendLink}
            editable={!loading}
          />

          <Pressable
            onPress={handleSendLink}
            disabled={loading}
            style={({ pressed }) => [
              styles.submitBtn,
              pressed && { opacity: 0.85 },
              loading && { opacity: 0.5 },
            ]}
          >
            <Text style={styles.submitLabel}>
              {loading ? 'SENDING...' : 'SEND MAGIC LINK'}
            </Text>
          </Pressable>

          <Text style={styles.finePrint}>
            No password needed. A one-tap sign-in link will arrive in your inbox.
          </Text>
        </View>

        {/* Bottom quote */}
        <View style={styles.quoteBlock}>
          <View style={styles.quoteBar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.quoteText}>
              "The best rewards are the ones you actually use."
            </Text>
            <Text style={styles.quoteAttr}>— The Editorial Curator</Text>
          </View>
        </View>

        {/* Legal */}
        <Text style={styles.legal}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, paddingHorizontal: spacing.xl },

  // Brand
  brandBlock: { marginBottom: 48 },
  goldRule: {
    width: 40, height: 3, backgroundColor: colors.gold,
    borderRadius: 2, marginBottom: 16,
  },
  brandName: {
    fontFamily: fontSerif.bold, fontSize: 22, color: colors.text,
    letterSpacing: -0.5, marginBottom: 4,
  },
  brandTagline: {
    fontFamily: fontSans.medium, fontSize: 9, color: colors.muted,
    letterSpacing: 2,
  },

  // Hero
  heroSection: { marginBottom: 20 },
  headline: {
    fontFamily: fontSerif.bold, fontSize: 34, color: colors.text,
    letterSpacing: -0.8, lineHeight: 42,
  },
  headlineItalic: {
    fontFamily: fontSerif.boldItalic, color: colors.gold,
  },
  subline: {
    fontFamily: fontSans.regular, fontSize: 15, color: colors.muted,
    lineHeight: 22, marginBottom: 40,
  },

  // Form
  form: { marginBottom: 40 },
  inputLabel: {
    fontFamily: fontSans.medium, fontSize: 10, color: colors.muted,
    letterSpacing: 1.2, marginBottom: 8,
  },
  input: {
    height: 56, backgroundColor: colors.surface,
    borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 18, fontSize: 16,
    fontFamily: fontSans.regular, color: colors.text,
    marginBottom: 16,
  },
  submitBtn: {
    height: 52, backgroundColor: colors.text, borderRadius: radius.sm,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  submitLabel: {
    fontFamily: fontSans.semiBold, fontSize: 12, color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  finePrint: {
    fontFamily: fontSans.regular, fontSize: 12, color: colors.muted,
    textAlign: 'center', lineHeight: 18,
  },

  // Quote
  quoteBlock: {
    flexDirection: 'row', gap: 14, marginBottom: 32,
    paddingTop: 8,
  },
  quoteBar: { width: 2, backgroundColor: colors.gold, borderRadius: 1 },
  quoteText: {
    fontFamily: fontSerif.italic, fontSize: 15, color: colors.text,
    lineHeight: 22, marginBottom: 6,
  },
  quoteAttr: {
    fontFamily: fontSans.medium, fontSize: 9, color: colors.muted,
    letterSpacing: 1, textTransform: 'uppercase',
  },

  // Legal
  legal: {
    fontFamily: fontSans.regular, fontSize: 11, color: colors.muted,
    textAlign: 'center', lineHeight: 16,
  },
});
