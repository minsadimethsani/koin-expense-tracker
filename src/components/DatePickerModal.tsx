import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Calendar, Check, X } from 'lucide-react-native';
import { COLORS, RADII, SPACING } from '../theme/tokens';

interface DatePickerModalProps {
  visible: boolean;
  currentDate: string;
  onSelect: (date: string) => void;
  onClose: () => void;
}

function formatOffsetDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DatePickerModal({
  visible,
  currentDate,
  onSelect,
  onClose,
}: DatePickerModalProps) {
  const [customInput, setCustomInput] = useState(currentDate);

  const quickDates = useMemo(
    () => [
      { label: 'Today', value: formatOffsetDate(0) },
      { label: 'Yesterday', value: formatOffsetDate(1) },
      { label: '2 days ago', value: formatOffsetDate(2) },
      { label: 'Nov 24, 2026', value: 'Nov 24, 2026' },
    ],
    []
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Receipt Date</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.quickList}>
            {quickDates.map((item) => {
              const active = currentDate === item.value;
              return (
                <Pressable
                  key={item.label}
                  style={[styles.quickRow, active && styles.quickRowActive]}
                  onPress={() => {
                    onSelect(item.value);
                    onClose();
                  }}
                >
                  <View style={styles.quickLeft}>
                    <Calendar size={16} color={active ? COLORS.accentDark : COLORS.textSecondary} />
                    <Text style={[styles.quickLabel, active && styles.quickLabelActive]}>
                      {item.label}
                    </Text>
                  </View>
                  <Text style={styles.quickValue}>{item.value}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.customLabel}>Or enter custom date</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={customInput}
              onChangeText={setCustomInput}
              placeholder="e.g. Nov 24, 2026"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
            <Pressable
              style={styles.applyBtn}
              onPress={() => {
                const trimmed = customInput.trim();
                if (trimmed) {
                  onSelect(trimmed);
                }
                onClose();
              }}
            >
              <Check size={18} color={COLORS.white} strokeWidth={2.5} />
            </Pressable>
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
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  quickList: {
    gap: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceSubtle,
  },
  quickRowActive: {
    backgroundColor: COLORS.accentSoft,
  },
  quickLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  quickLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  quickLabelActive: {
    color: COLORS.accentDark,
  },
  quickValue: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  customLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  inputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    height: 46,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surfaceSubtle,
  },
  applyBtn: {
    width: 46,
    height: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
