import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, Image as ImageIcon, Sparkles, X } from 'lucide-react-native';
import { SAMPLE_RECEIPT_PRESETS, SampleReceiptOption } from '../services/receiptExtractor';
import { COLORS, RADII, SPACING } from '../theme/tokens';
import { CategoryBadge } from './CategoryBadge';

interface SampleReceiptModalProps {
  visible: boolean;
  onCamera: () => void;
  onGallery: () => void;
  onSelectPreset: (preset: SampleReceiptOption) => void;
  onClose: () => void;
}

export function SampleReceiptModal({
  visible,
  onCamera,
  onGallery,
  onSelectPreset,
  onClose,
}: SampleReceiptModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Scan a Bill</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
              onPress={() => {
                onClose();
                onCamera();
              }}
            >
              <Camera size={20} color={COLORS.textPrimary} />
              <Text style={styles.actionLabel}>Camera</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
              onPress={() => {
                onClose();
                onGallery();
              }}
            >
              <ImageIcon size={20} color={COLORS.textPrimary} />
              <Text style={styles.actionLabel}>Gallery</Text>
            </Pressable>
          </View>

          <View style={styles.presetHeader}>
            <Sparkles size={14} color={COLORS.accentDark} />
            <Text style={styles.presetHeaderText}>Or try a sample receipt</Text>
          </View>

          <View style={styles.presetList}>
            {SAMPLE_RECEIPT_PRESETS.map((preset) => (
              <Pressable
                key={preset.sampleType}
                style={({ pressed }) => [styles.presetRow, pressed && styles.pressed]}
                onPress={() => {
                  onClose();
                  onSelectPreset(preset);
                }}
              >
                <CategoryBadge category={preset.category} size={40} />
                <View style={styles.presetInfo}>
                  <Text style={styles.presetTitle}>{preset.label}</Text>
                  <Text style={styles.presetSub}>{preset.subtitle}</Text>
                </View>
                <Text style={styles.useText}>
                  {preset.sampleType === 'invalid-photo' ? 'Test' : 'Scan'}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl + 12,
    paddingTop: SPACING.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceMuted,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  presetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  presetHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accentDark,
  },
  presetList: {
    gap: SPACING.sm,
  },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: SPACING.md,
  },
  presetInfo: {
    flex: 1,
  },
  presetTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  presetSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  useText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accentDark,
  },
  pressed: {
    opacity: 0.75,
  },
});
