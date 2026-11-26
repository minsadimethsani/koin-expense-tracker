import { Platform, TextStyle } from 'react-native';

export const COLORS = {
  background: '#F4F1EA',
  surface: '#FFFFFF',
  surfaceMuted: '#EFECE4',
  surfaceSubtle: '#F8F7F4',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  accent: '#10B981',
  accentDark: '#059669',
  accentSoft: '#D1FAE5',
  accentBorder: '#A7F3D0',
  border: '#E7E4DC',
  borderSubtle: '#ECEAE3',
  danger: '#EF4444',
  dangerSoft: '#FEE2E2',
  white: '#FFFFFF',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const TYPOGRAPHY: Record<string, TextStyle> = {
  tabularNums: {
    fontVariant: ['tabular-nums'],
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.accentDark,
    textTransform: 'uppercase',
  },
  screenTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: COLORS.textPrimary,
  },
};

export const CARD_SHADOW = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  android: {
    elevation: 1,
  },
  default: {},
});
