import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { Camera, CheckCircle2, Image as ImageIcon, Plus, ReceiptText } from 'lucide-react-native';

import { CategoryBadge } from '../components/CategoryBadge';
import { SampleReceiptModal } from '../components/SampleReceiptModal';
import { ScanErrorState, ScanningOverlay } from '../components/ScanningOverlay';
import { useExpenses } from '../context/ExpenseContext';
import { RootStackParamList } from '../navigation/types';
import {
  extractReceipt,
  SampleReceiptOption,
} from '../services/receiptExtractor';
import { CARD_SHADOW, COLORS, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Expense } from '../types/expense';
import { formatCurrency } from '../utils/currency';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function ExpensesScreen() {
  const navigation = useNavigation<NavProp>();
  const { expenses, lastSavedMessage, clearSavedMessage } = useExpenses();

  const [isScanning, setIsScanning] = useState(false);
  const [scanningUri, setScanningUri] = useState<string | undefined>(undefined);
  const [scanError, setScanError] = useState<ScanErrorState | null>(null);
  const [scanModalVisible, setScanModalVisible] = useState(false);

  useEffect(() => {
    if (!lastSavedMessage) return;
    const timer = setTimeout(clearSavedMessage, 3200);
    return () => clearTimeout(timer);
  }, [lastSavedMessage, clearSavedMessage]);

  const runExtraction = async (options: {
    uri?: string;
    base64?: string | null;
    mimeType?: string;
    preset?: SampleReceiptOption;
  }) => {
    setScanError(null);
    setScanningUri(options.uri);
    setIsScanning(true);

    const result = options.preset
      ? await extractReceipt(undefined, {
          isSamplePreset: true,
          sampleType: options.preset.sampleType,
        })
      : await extractReceipt(options.uri, {
          base64: options.base64,
          mimeType: options.mimeType,
        });

    if (!result.isReceipt) {
      setScanError({
        mode: result.mode,
        message:
          result.rejectionReason ||
          "This doesn't look like a receipt or bill. Please try another photo.",
      });
      return;
    }

    setIsScanning(false);
    navigation.navigate('ReviewReceipt', {
      extracted: {
        merchantName: result.merchantName,
        date: result.date,
        category: result.category,
        items: result.items.map((item) => ({
          id: item.id,
          name: item.name,
          priceCents: Math.round(item.price * 100),
        })),
        receiptUri: options.uri,
        source: result.mode === 'live-api' ? 'live-api' : 'simulated',
      },
    });
  };

  const handleCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Camera Permission Needed',
        'Please allow camera access in your device settings to snap receipts, or try a sample receipt instead.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Use Sample', onPress: () => setScanModalVisible(true) },
        ]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      await runExtraction({
        uri: asset.uri,
        base64: asset.base64,
        mimeType: asset.mimeType ?? 'image/jpeg',
      });
    }
  };

  const handleGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Photo Library Permission Needed',
        'Please allow photo library access to upload receipt images, or try a sample receipt instead.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Use Sample', onPress: () => setScanModalVisible(true) },
        ]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      await runExtraction({
        uri: asset.uri,
        base64: asset.base64,
        mimeType: asset.mimeType ?? 'image/jpeg',
      });
    }
  };

  const handleSelectPreset = async (preset: SampleReceiptOption) => {
    await runExtraction({ preset });
  };

  const renderExpenseRow = ({ item, index }: { item: Expense; index: number }) => (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 40, 200)).duration(240)}>
      <View style={styles.txRow}>
        <CategoryBadge category={item.category} size={44} />
        <View style={styles.txInfo}>
          <Text style={styles.txMerchant} numberOfLines={1}>
            {item.merchantName}
          </Text>
          <Text style={styles.txTime}>{item.timestampLabel}</Text>
        </View>
        <Text style={[styles.txAmount, TYPOGRAPHY.tabularNums]}>
          {formatCurrency(item.totalCents)}
        </Text>
      </View>
      {index < expenses.length - 1 && <View style={styles.txDivider} />}
    </Animated.View>
  );

  const ListHeader = () => (
    <View>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={TYPOGRAPHY.eyebrow}>KOIN</Text>
          <Text style={TYPOGRAPHY.screenTitle}>Expenses</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.scanPill, pressed && styles.pressed]}
          onPress={() => setScanModalVisible(true)}
        >
          <Plus size={16} color={COLORS.textPrimary} strokeWidth={2.5} />
          <Text style={styles.scanPillText}>Scan Bill</Text>
        </Pressable>
      </View>

      {/* Saved Toast */}
      {lastSavedMessage && (
        <Animated.View
          entering={FadeInDown.duration(220)}
          exiting={FadeOutUp.duration(180)}
          style={styles.toast}
        >
          <CheckCircle2 size={18} color={COLORS.accentDark} />
          <Text style={styles.toastText}>{lastSavedMessage} · Added to Recent Activity</Text>
        </Animated.View>
      )}

      {/* Dashed-Border Upload Card */}
      <View style={[styles.uploadCard, CARD_SHADOW]}>
        <View style={styles.receiptBadge}>
          <ReceiptText size={24} color={COLORS.accentDark} strokeWidth={1.9} />
        </View>

        <Text style={styles.uploadTitle}>Upload or Snap a Bill</Text>
        <Text style={styles.uploadSubtitle}>Less typing. More living.</Text>

        <View style={styles.buttonRow}>
          <Pressable
            style={({ pressed }) => [styles.sourceBtn, pressed && styles.pressed]}
            onPress={handleCamera}
          >
            <Camera size={18} color={COLORS.textPrimary} strokeWidth={1.9} />
            <Text style={styles.sourceBtnText}>Camera</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.sourceBtn, pressed && styles.pressed]}
            onPress={handleGallery}
          >
            <ImageIcon size={18} color={COLORS.textPrimary} strokeWidth={1.9} />
            <Text style={styles.sourceBtnText}>Gallery</Text>
          </Pressable>
        </View>
      </View>

      {/* Recent Activity Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={TYPOGRAPHY.sectionTitle}>Recent Activity</Text>
        <Text style={styles.sectionPeriod}>This week</Text>
      </View>
    </View>
  );

  const renderEmptyActivity = () => (
    <View style={[styles.emptyCard, CARD_SHADOW]}>
      <View style={styles.emptyIconWrap}>
        <ReceiptText size={22} color={COLORS.textSecondary} strokeWidth={1.8} />
      </View>
      <Text style={styles.emptyTitle}>No expenses yet</Text>
      <Text style={styles.emptySubtitle}>
        Upload or snap a bill above to review and save your first expense.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        renderItem={renderExpenseRow}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={renderEmptyActivity}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <SampleReceiptModal
        visible={scanModalVisible}
        onCamera={handleCamera}
        onGallery={handleGallery}
        onSelectPreset={handleSelectPreset}
        onClose={() => setScanModalVisible(false)}
      />

      <ScanningOverlay
        visible={isScanning}
        receiptUri={scanningUri}
        error={scanError}
        onDismissError={() => {
          setIsScanning(false);
          setScanError(null);
        }}
        onUseSample={() => {
          setIsScanning(false);
          setScanError(null);
          setScanModalVisible(true);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: Platform.OS === 'android' ? SPACING.md : SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  scanPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  scanPillText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.lg,
  },
  toastText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.accentDark,
    flex: 1,
  },
  uploadCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.accentBorder,
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  receiptBadge: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    width: '100%',
  },
  sourceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceMuted,
  },
  sourceBtnText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionPeriod: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: SPACING.md,
  },
  txInfo: {
    flex: 1,
  },
  txMerchant: {
    fontSize: 15.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  txTime: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  txAmount: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  txDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 56,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
  },
  emptyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.78,
  },
});
