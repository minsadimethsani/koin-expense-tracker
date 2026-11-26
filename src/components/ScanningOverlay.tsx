import React, { useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { AlertTriangle, ReceiptText, Sparkles, X } from 'lucide-react-native';
import { ExtractionResult } from '../services/receiptExtractor';
import { COLORS, RADII, SPACING } from '../theme/tokens';

const SCAN_STEPS = [
  'Reading your receipt...',
  'Checking bill details...',
  'Listing your items...',
];

export interface ScanErrorState {
  mode: ExtractionResult['mode'];
  message: string;
}

interface ScanningOverlayProps {
  visible: boolean;
  receiptUri?: string;
  error?: ScanErrorState | null;
  onDismissError?: () => void;
  onUseSample?: () => void;
}

export function ScanningOverlay({
  visible,
  receiptUri,
  error,
  onDismissError,
  onUseSample,
}: ScanningOverlayProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const scanY = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!visible || error) {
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

    const t0 = setTimeout(() => setStepIndex(0), 0);
    const t1 = setTimeout(() => setStepIndex(1), 500);
    const t2 = setTimeout(() => setStepIndex(2), 1050);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [visible, error, scanY, pulse]);

  const beamStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value }],
  }));

  const iconPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const errorTitle =
    error?.mode === 'offline-blocked' ? 'Scanner Unavailable' : 'Not a Receipt';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (error && onDismissError) {
          onDismissError();
        }
      }}
    >
      <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={styles.backdrop}>
        <View style={styles.card}>
          {error && onDismissError && (
            <Pressable
              onPress={onDismissError}
              hitSlop={12}
              accessibilityLabel="Close"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <X size={20} color={COLORS.textSecondary} />
            </Pressable>
          )}
          <View style={[styles.previewFrame, error && styles.previewFrameError]}>
            {receiptUri ? (
              <Image source={{ uri: receiptUri }} style={styles.previewImage} resizeMode="cover" />
            ) : (
              <Animated.View style={[styles.placeholderIcon, iconPulseStyle]}>
                <ReceiptText size={44} color={COLORS.accentDark} strokeWidth={1.8} />
              </Animated.View>
            )}
            {!error && <Animated.View style={[styles.scanBeam, beamStyle]} />}
          </View>

          {error ? (
            <>
              <View style={styles.errorBadgeRow}>
                <AlertTriangle size={14} color={COLORS.danger} />
                <Text style={styles.errorBadgeText}>PLEASE CHECK PHOTO</Text>
              </View>

              <Text style={styles.title}>{errorTitle}</Text>
              <Text style={styles.errorMessage}>{error.message}</Text>

              <View style={styles.errorActions}>
                <Pressable
                  onPress={onDismissError}
                  style={({ pressed }) => [styles.primaryErrorBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.primaryErrorBtnText}>Try Another Photo</Text>
                </Pressable>

                {onUseSample && (
                  <Pressable
                    onPress={onUseSample}
                    style={({ pressed }) => [styles.secondaryErrorBtn, pressed && styles.pressed]}
                  >
                    <Text style={styles.secondaryErrorBtnText}>Use Sample Receipt</Text>
                  </Pressable>
                )}
              </View>
            </>
          ) : (
            <>
              <View style={styles.badgeRow}>
                <Sparkles size={15} color={COLORS.accentDark} />
                <Text style={styles.badgeText}>KOIN SMART SCAN</Text>
              </View>

              <Text style={styles.title}>Extracting Receipt</Text>
              <Text style={styles.subtitle}>{SCAN_STEPS[stepIndex]}</Text>
            </>
          )}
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
    maxWidth: 330,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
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
  previewFrameError: {
    borderColor: COLORS.danger,
    borderWidth: 1.5,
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
  errorBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.dangerSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginBottom: SPACING.sm,
  },
  errorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: COLORS.danger,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: SPACING.xl,
  },
  errorActions: {
    width: '100%',
    gap: SPACING.sm,
  },
  primaryErrorBtn: {
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryErrorBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  secondaryErrorBtn: {
    height: 42,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryErrorBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  pressed: {
    opacity: 0.8,
  },
});
