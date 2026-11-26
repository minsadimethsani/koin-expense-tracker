import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight, ReceiptText, TrendingUp } from 'lucide-react-native';
import { CategoryBadge } from '../components/CategoryBadge';
import { useExpenses } from '../context/ExpenseContext';
import { RootTabParamList } from '../navigation/types';
import { CARD_SHADOW, COLORS, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { formatCurrency } from '../utils/currency';

type TabNav = BottomTabNavigationProp<RootTabParamList>;

export function HomeScreen() {
  const navigation = useNavigation<TabNav>();
  const { expenses, weeklyTotalCents } = useExpenses();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={TYPOGRAPHY.eyebrow}>KOIN</Text>
        <Text style={[TYPOGRAPHY.screenTitle, styles.title]}>Overview</Text>

        <View style={[styles.heroCard, CARD_SHADOW]}>
          <Text style={styles.heroLabel}>Spent This Week</Text>
          <Text style={[styles.heroAmount, TYPOGRAPHY.tabularNums]}>
            {formatCurrency(weeklyTotalCents)}
          </Text>
          <View style={styles.heroMeta}>
            <TrendingUp size={15} color={COLORS.accentDark} />
            <Text style={styles.heroMetaText}>{expenses.length} tracked receipts</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.ctaBtn, pressed && { opacity: 0.85 }]}
            onPress={() => navigation.navigate('Expenses')}
          >
            <ReceiptText size={17} color={COLORS.textPrimary} />
            <Text style={styles.ctaText}>Scan a New Receipt</Text>
            <ArrowRight size={16} color={COLORS.textPrimary} />
          </Pressable>
        </View>

        <Text style={[TYPOGRAPHY.sectionTitle, styles.sectionTitle]}>Latest Entries</Text>
        <View style={[styles.listCard, CARD_SHADOW]}>
          {expenses.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No expenses recorded yet.</Text>
            </View>
          ) : (
            expenses.slice(0, 3).map((exp, idx) => (
              <View key={exp.id}>
                <View style={styles.row}>
                  <CategoryBadge category={exp.category} size={40} />
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowMerchant}>{exp.merchantName}</Text>
                    <Text style={styles.rowCat}>{exp.category}</Text>
                  </View>
                  <Text style={[styles.rowAmount, TYPOGRAPHY.tabularNums]}>
                    {formatCurrency(exp.totalCents)}
                  </Text>
                </View>
                {idx < Math.min(expenses.length, 3) - 1 && <View style={styles.divider} />}
              </View>
            ))
          )}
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
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xxl,
  },
  heroLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  heroAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.8,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginBottom: SPACING.xl,
  },
  heroMetaText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accentDark,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: RADII.md,
    height: 46,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    marginBottom: SPACING.md,
  },
  listCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: SPACING.md,
  },
  rowInfo: {
    flex: 1,
  },
  rowMerchant: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rowCat: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rowAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  emptyWrap: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});
