import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Car,
  Coffee,
  Film,
  Heart,
  ShoppingBag,
  ShoppingBasket,
  Tag,
  Zap,
} from 'lucide-react-native';
import { ExpenseCategory } from '../types/expense';

interface CategoryStyle {
  bg: string;
  fg: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

export const CATEGORY_STYLES: Record<ExpenseCategory, CategoryStyle> = {
  'Food & Dining': { bg: '#DCFCE7', fg: '#059669', Icon: Coffee },
  Groceries: { bg: '#EDE9FE', fg: '#7C3AED', Icon: ShoppingBasket },
  Transport: { bg: '#DBEAFE', fg: '#2563EB', Icon: Car },
  Shopping: { bg: '#FFEDD5', fg: '#EA580C', Icon: ShoppingBag },
  Utilities: { bg: '#CFFAFE', fg: '#0891B2', Icon: Zap },
  Health: { bg: '#FFE4E6', fg: '#E11D48', Icon: Heart },
  Entertainment: { bg: '#E0E7FF', fg: '#4F46E5', Icon: Film },
  Other: { bg: '#F1F5F9', fg: '#475569', Icon: Tag },
};

interface CategoryBadgeProps {
  category: ExpenseCategory;
  size?: number;
}

export function CategoryBadge({ category, size = 44 }: CategoryBadgeProps) {
  const { bg, fg, Icon } = CATEGORY_STYLES[category] ?? CATEGORY_STYLES.Other;
  const iconSize = Math.round(size * 0.45);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.3),
          backgroundColor: bg,
        },
      ]}
    >
      <Icon size={iconSize} color={fg} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
