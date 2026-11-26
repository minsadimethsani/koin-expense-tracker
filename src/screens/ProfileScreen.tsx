import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cpu, ShieldCheck, Sparkles } from 'lucide-react-native';
import { hasLiveExtractionKey } from '../services/receiptExtractor';
import { CARD_SHADOW, COLORS, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';

export function ProfileScreen() {
  const liveApiEnabled = hasLiveExtractionKey();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={TYPOGRAPHY.eyebrow}>KOIN</Text>
        <Text style={[TYPOGRAPHY.screenTitle, styles.title]}>Profile</Text>

        <View style={[styles.card, CARD_SHADOW]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>K</Text>
          </View>
          <Text style={styles.name}>Koin Member</Text>
          <Text style={styles.email}>Personal Finance Workspace</Text>
        </View>

        <View style={[styles.card, CARD_SHADOW, styles.infoCard]}>
          <View style={styles.row}>
            <Sparkles size={18} color={COLORS.accentDark} />
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Receipt Extraction Engine</Text>
              <Text style={styles.rowSub}>
                {liveApiEnabled
                  ? 'Live Multimodal Vision API active (with automatic fallback)'
                  : 'Simulated preset extraction active (add API key in .env for live OCR)'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Cpu size={18} color={COLORS.accentDark} />
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Precision Currency Math</Text>
              <Text style={styles.rowSub}>Integer-cent calculation prevents floating-point drift</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <ShieldCheck size={18} color={COLORS.accentDark} />
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Local-First State</Text>
              <Text style={styles.rowSub}>Expenses stay in session memory for instant review</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.xl,
  },
  title: {
    marginBottom: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.accentDark,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  email: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoCard: {
    alignItems: 'stretch',
    gap: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rowSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
});
