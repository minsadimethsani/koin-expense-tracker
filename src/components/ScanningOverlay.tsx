import React, { useEffect, useState } from 'react';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ReceiptText, Sparkles } from 'lucide-react-native';
import { COLORS, RADII, SPACING } from '../theme/tokens';

const SCAN_STEPS = [
  'Reading receipt image...',
  'Detecting merchant & date...',
  'Extracting line items...',
];

interface ScanningOverlayProps {
  visible: boolean;
  receiptUri?: string;
}

export function ScanningOverlay({ visible, receiptUri }: ScanningOverlayProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const scanY = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!visible) {
      setStepIndex(0);
      return;
    }

    scanY.value = withRepeat(
      withSequence(
        withTiming(120, { duration: 950, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 950, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    pulse.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 700 }),
        withTiming(1, { duration: 700 })
      ),
      -1,
      true
    );

    const t1 = setTimeout(() => setStepIndex(1), 500);
    const t2 = setTimeout(() => setStepIndex(2), 1050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [visible, scanY, pulse]);

  const beamStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value }],
  }));

  const iconPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.previewFrame}>
            {receiptUri ? (
              <Image source={{ uri: receiptUri }} style={styles.previewImage} resizeMode="cover" />
            ) : (
              <Animated.View style={[styles.placeholderIcon, iconPulseStyle]}>
                <ReceiptText size={44} color={COLORS.accentDark} strokeWidth={1.8} />
              </Animated.View>
            )}
            <Animated.View style={[styles.scanBeam, beamStyle]} />
          </View>

          <View style={styles.badgeRow}>
            <Sparkles size={15} color={COLORS.accentDark} />
            <Text style={styles.badgeText}>KOIN SMART SCAN</Text>
          </View>

          <Text style={styles.title}>Extracting Receipt</Text>
          <Text style={styles.subtitle}>{SCAN_STEPS[stepIndex]}</Text>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewFrame: {
    width: 112,
    height: 140,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  placeholderIcon: {
    width: 72,
    height: 72,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanBeam: {
    position: 'absolute',
    top: 8,
    left: 6,
    right: 6,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
    shadowColor: COLORS.accent,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginBottom: SPACING.sm,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: COLORS.accentDark,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
