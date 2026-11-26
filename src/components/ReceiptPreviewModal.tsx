import React from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ReceiptText, X } from 'lucide-react-native';
import { COLORS, RADII, SPACING } from '../theme/tokens';

interface ReceiptPreviewModalProps {
  visible: boolean;
  uri?: string;
  merchantName: string;
  onClose: () => void;
}

export function ReceiptPreviewModal({
  visible,
  uri,
  merchantName,
  onClose,
}: ReceiptPreviewModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={12}>
          <X size={22} color={COLORS.white} />
        </Pressable>

        <View style={styles.container}>
          {uri ? (
            <Image source={{ uri }} style={styles.image} resizeMode="contain" />
          ) : (
            <View style={styles.mockReceipt}>
              <ReceiptText size={48} color={COLORS.accentDark} strokeWidth={1.6} />
              <Text style={styles.mockTitle}>{merchantName || 'Sample Receipt'}</Text>
              <Text style={styles.mockSub}>Simulated receipt scan preview</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  closeBtn: {
    position: 'absolute',
    top: 56,
    right: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  container: {
    width: '100%',
    height: '72%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: RADII.lg,
  },
  mockReceipt: {
    width: '85%',
    aspectRatio: 0.72,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
    gap: SPACING.sm,
  },
  mockTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  mockSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
