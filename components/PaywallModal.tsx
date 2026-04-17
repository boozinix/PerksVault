import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Modal, Pressable, Linking, ActivityIndicator,
} from 'react-native';
import { X, Zap, CreditCard, Bell, Download } from 'lucide-react-native';
import { theme } from '@/lib/theme';
import { createCheckoutSession } from '@/lib/subscription';

type Props = {
  visible: boolean;
  onClose: () => void;
  reason?: string; // e.g. "You've reached the free plan limit"
};

const PERKS = [
  { icon: CreditCard, label: 'Unlimited cards' },
  { icon: Bell, label: 'Push + email reminders' },
  { icon: Download, label: 'Calendar export (ICS)' },
  { icon: Zap, label: 'Priority support' },
];

export function PaywallModal({ visible, onClose, reason }: Props) {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    const url = await createCheckoutSession();
    setLoading(false);

    if (url) {
      await Linking.openURL(url);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Close */}
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <X size={20} color={theme.colors.textMuted} strokeWidth={1.75} />
          </Pressable>

          {/* Badge */}
          <View style={styles.badge}>
            <Zap size={14} color={theme.colors.gold} strokeWidth={2} fill={theme.colors.gold} />
            <Text style={styles.badgeLabel}>Rewards Tracker Pro</Text>
          </View>

          <Text style={styles.title}>Unlock every dollar</Text>
          <Text style={styles.subtitle}>
            {reason ?? 'Upgrade to Pro to track unlimited cards and never miss a benefit.'}
          </Text>

          {/* Features */}
          <View style={styles.perks}>
            {PERKS.map(({ icon: Icon, label }) => (
              <View key={label} style={styles.perkRow}>
                <Icon size={16} color={theme.colors.gold} strokeWidth={1.75} />
                <Text style={styles.perkLabel}>{label}</Text>
              </View>
            ))}
          </View>

          {/* CTA */}
          <Pressable style={styles.upgradeBtn} onPress={handleUpgrade} disabled={loading}>
            {loading
              ? <ActivityIndicator color={theme.colors.bg} size="small" />
              : <Text style={styles.upgradeBtnLabel}>Upgrade to Pro</Text>
            }
          </Pressable>

          <Text style={styles.fine}>Cancel anytime · Billed monthly</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 28,
    paddingBottom: 48,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.goldBg,
    borderWidth: 1,
    borderColor: theme.colors.goldBorder,
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 20,
    marginTop: 8,
  },
  badgeLabel: { fontSize: 12, fontWeight: '700', color: theme.colors.gold, letterSpacing: 0.3 },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },
  perks: {
    width: '100%',
    gap: 14,
    marginBottom: 28,
  },
  perkRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  perkLabel: { fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },
  upgradeBtn: {
    width: '100%',
    backgroundColor: theme.colors.gold,
    paddingVertical: 16,
    borderRadius: theme.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    minHeight: 52,
  },
  upgradeBtnLabel: { fontSize: 16, fontWeight: '800', color: theme.colors.bg, letterSpacing: -0.2 },
  fine: { fontSize: 12, color: theme.colors.textMuted },
});
