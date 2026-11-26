import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryBadge, CATEGORY_STYLES } from '../components/CategoryBadge';
import { useExpenses } from '../context/ExpenseContext';
import { CARD_SHADOW, COLORS, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { ExpenseCategory } from '../types/expense';
import { formatCurrency } from '../utils/currency';

export function InsightsScreen() {
  const { expenses, weeklyTotalCents } = useExpenses();

  const breakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    for (const exp of expenses) {
      map.set(exp.category, (map.get(exp.category) ?? 0) + exp.totalCents);
    }
    return Array.from(map.entries())
      .map(([category, totalCents]) => ({
        category,
        totalCents,
        pct: weeklyTotalCents > 0 ? Math.round((totalCents / weeklyTotalCents) * 100) : 0,
      }))
      .sort((a, b) => b.totalCents - a.totalCents);
  }, [expenses, weeklyTotalCents]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={TYPOGRAPHY.eyebrow}>KOIN</Text>
        <Text style={[TYPOGRAPHY.screenTitle, styles.title]}>Insights</Text>

        <View style={[styles.card, CARD_SHADOW]}>
          <Text style={styles.cardTitle}>Spending by Category</Text>
          <Text style={styles.cardSub}>
            Total: <Text style={[styles.bold, TYPOGRAPHY.tabularNums]}>{formatCurrency(weeklyTotalCents)}</Text>
          </Text>

          <View style={styles.bars}>
            {breakdown.length === 0 ? (
              <Text style={styles.emptyText}>
                Scan your first receipt to see spending insights by category.
              </Text>
            ) : (
              breakdown.map((row) => {
                const barColor = CATEGORY_STYLES[row.category]?.fg ?? COLORS.accent;
                return (
                  <View key={row.category} style={styles.barRow}>
                    <View style={styles.barTop}>
                      <View style={styles.barLeft}>
                        <CategoryBadge category={row.category} size={32} />
                        <Text style={styles.catLabel}>{row.category}</Text>
                      </View>
                      <Text style={[styles.catAmount, TYPOGRAPHY.tabularNums]}>
                        {formatCurrency(row.totalCents)} ({row.pct}%)
                      </Text>
                    </View>
                    <View style={styles.track}>
                      <View
                        style={[
                          styles.fill,
                          { width: `${Math.max(row.pct, 4)}%`, backgroundColor: barColor },
                        ]}
                      />
                    </View>
                  </View>
                );
              })
            )}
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
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardSub: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: SPACING.xl,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  bars: {
    gap: SPACING.lg,
  },
  barRow: {
    gap: 8,
  },
  barTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  barLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  catLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  catAmount: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceSubtle,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
