import React, { useMemo, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  Pencil,
  Plus,
  ReceiptText,
  Trash2,
} from 'lucide-react-native';

import { CategoryPickerModal } from '../components/CategoryPickerModal';
import { DatePickerModal } from '../components/DatePickerModal';
import { ReceiptPreviewModal } from '../components/ReceiptPreviewModal';
import { useExpenses } from '../context/ExpenseContext';
import { RootStackParamList } from '../navigation/types';
import { CARD_SHADOW, COLORS, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { ExpenseCategory, LineItem } from '../types/expense';
import {
  formatCents,
  formatCurrency,
  parseCurrencyToCents,
  sanitizePriceInput,
  sumItemsCents,
} from '../utils/currency';

type ReviewRouteProp = RouteProp<RootStackParamList, 'ReviewReceipt'>;
type NavProp = NativeStackNavigationProp<RootStackParamList>;

interface EditableLineItem extends LineItem {
  priceText: string;
}

export function ReviewReceiptScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<ReviewRouteProp>();
  const { extracted } = route.params;
  const { addExpense } = useExpenses();

  const merchantInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [merchantName, setMerchantName] = useState(extracted.merchantName);
  const [date, setDate] = useState(extracted.date);
  const [category, setCategory] = useState<ExpenseCategory>(extracted.category);
  const [items, setItems] = useState<EditableLineItem[]>(() =>
    extracted.items.map((item) => ({
      ...item,
      priceText: formatCents(item.priceCents),
    }))
  );

  const [validationError, setValidationError] = useState<string | null>(null);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);

  const totalCents = useMemo(() => sumItemsCents(items), [items]);
  const itemCountLabel = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;

  const handleUpdateItemName = (id: string, name: string) => {
    setValidationError(null);
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, name } : item)));
  };

  const handleUpdateItemPrice = (id: string, rawText: string) => {
    setValidationError(null);
    const sanitized = sanitizePriceInput(rawText);
    const parsedCents = parseCurrencyToCents(sanitized);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              priceText: sanitized,
              priceCents: parsedCents ?? 0,
            }
          : item
      )
    );
  };

  const handlePriceBlur = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              priceText: formatCents(item.priceCents),
            }
          : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setValidationError(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddItem = () => {
    setValidationError(null);
    const newItem: EditableLineItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      priceCents: 0,
      priceText: '0.00',
    };
    setItems((prev) => [...prev, newItem]);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 120);
  };

  const handleConfirmAndSave = () => {
    const missingFields: string[] = [];

    if (!merchantName.trim()) {
      missingFields.push('Merchant Name');
    }
    if (!date.trim()) {
      missingFields.push('Date');
    }
    if (!category) {
      missingFields.push('Category');
    }

    const hasMissingLineItems =
      items.length === 0 ||
      items.some((item) => {
        const parsed = parseCurrencyToCents(item.priceText);
        return !item.name.trim() || !item.priceText.trim() || parsed === null || parsed < 0;
      });
    if (hasMissingLineItems) {
      missingFields.push('Line Items (name & price)');
    }

    if (totalCents <= 0) {
      missingFields.push('Total Amount');
    }

    if (missingFields.length > 0) {
      setValidationError(
        `Please fill in the missing details: ${missingFields.join(', ')}.`
      );
      if (!merchantName.trim()) {
        merchantInputRef.current?.focus();
      }
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    addExpense({
      merchantName: merchantName.trim(),
      date: date.trim(),
      category,
      items: items.map(({ id, name, priceCents }) => ({
        id,
        name: name.trim(),
        priceCents,
      })),
      receiptUri: extracted.receiptUri,
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={12}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <ArrowLeft size={22} color={COLORS.textPrimary} strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.topBarTitle}>Review Receipt</Text>
        </View>

        <Pressable
          onPress={() => setPreviewModalVisible(true)}
          style={({ pressed }) => [styles.thumbWrap, pressed && styles.pressed]}
        >
          {extracted.receiptUri ? (
            <Image
              source={{ uri: extracted.receiptUri }}
              style={styles.thumbImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbPlaceholder}>
              <ReceiptText size={20} color={COLORS.white} strokeWidth={1.8} />
            </View>
          )}
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 12}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Validation Banner */}
          {validationError && (
            <Animated.View entering={FadeInDown.duration(180)} style={styles.errorBanner}>
              <AlertCircle size={17} color={COLORS.danger} />
              <Text style={styles.errorText}>{validationError}</Text>
            </Animated.View>
          )}

          {/* White Summary Card */}
          <View style={[styles.summaryCard, CARD_SHADOW]}>
            <Text style={styles.fieldLabel}>Merchant Name</Text>
            <View style={styles.merchantRow}>
              <TextInput
                ref={merchantInputRef}
                value={merchantName}
                onChangeText={(text) => {
                  setValidationError(null);
                  setMerchantName(text);
                }}
                placeholder="Enter merchant name"
                placeholderTextColor={COLORS.textMuted}
                style={styles.merchantInput}
                returnKeyType="done"
              />
              <Pressable
                onPress={() => merchantInputRef.current?.focus()}
                hitSlop={10}
                style={styles.editIconBtn}
              >
                <Pencil size={17} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.metaRow}>
              <View style={styles.metaCol}>
                <Text style={styles.fieldLabel}>Date</Text>
                <Pressable
                  onPress={() => setDateModalVisible(true)}
                  style={({ pressed }) => [styles.dateBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.dateText} numberOfLines={1}>
                    {date}
                  </Text>
                  <Calendar size={15} color={COLORS.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.metaColRight}>
                <Text style={styles.fieldLabel}>Category</Text>
                <Pressable
                  onPress={() => setCategoryModalVisible(true)}
                  style={({ pressed }) => [styles.categoryPill, pressed && styles.pressed]}
                >
                  <Text style={styles.categoryPillText} numberOfLines={1}>
                    {category}
                  </Text>
                  <ChevronDown size={14} color={COLORS.accentDark} strokeWidth={2.5} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Extracted Items Section */}
          <View style={styles.itemsHeader}>
            <Text style={TYPOGRAPHY.sectionTitle}>Extracted Items</Text>
            <Text style={styles.itemsCountLabel}>{itemCountLabel}</Text>
          </View>

          <View style={styles.itemsList}>
            {items.map((item, index) => (
              <Animated.View
                key={item.id}
                layout={LinearTransition.duration(180)}
                entering={FadeInDown.duration(180)}
              >
                <View style={styles.itemRow}>
                  <TextInput
                    value={item.name}
                    onChangeText={(text) => handleUpdateItemName(item.id, text)}
                    placeholder="Item name"
                    placeholderTextColor={COLORS.textMuted}
                    style={styles.itemNameInput}
                    returnKeyType="done"
                  />

                  <View style={styles.priceBox}>
                    <Text style={styles.dollarSign}>$</Text>
                    <TextInput
                      value={item.priceText}
                      onChangeText={(text) => handleUpdateItemPrice(item.id, text)}
                      onBlur={() => handlePriceBlur(item.id)}
                      keyboardType="decimal-pad"
                      selectTextOnFocus
                      placeholder="0.00"
                      placeholderTextColor={COLORS.textMuted}
                      style={[styles.priceInput, TYPOGRAPHY.tabularNums]}
                    />
                  </View>

                  <Pressable
                    onPress={() => handleDeleteItem(item.id)}
                    hitSlop={10}
                    style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
                  >
                    <Trash2 size={18} color={COLORS.textSecondary} />
                  </Pressable>
                </View>
                {index < items.length - 1 && <View style={styles.itemDivider} />}
              </Animated.View>
            ))}
          </View>

          {/* + Add Item Button */}
          <Pressable
            onPress={handleAddItem}
            style={({ pressed }) => [styles.addItemBtn, pressed && styles.pressed]}
          >
            <Plus size={18} color={COLORS.accentDark} strokeWidth={2.4} />
            <Text style={styles.addItemText}>Add Item</Text>
          </Pressable>

          {/* Helper Note */}
          <View style={styles.helperRow}>
            <Check size={14} color={COLORS.textSecondary} strokeWidth={2.2} />
            <Text style={styles.helperText}>All set? Give your items a quick check.</Text>
          </View>
        </ScrollView>

        {/* Sticky White Bottom Summary Bar */}
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={[styles.totalValue, TYPOGRAPHY.tabularNums]}>
                {formatCurrency(totalCents)}
              </Text>
            </View>
            <View style={styles.itemCountBadge}>
              <Check size={14} color={COLORS.accentDark} strokeWidth={2.5} />
              <Text style={styles.itemCountBadgeText}>{itemCountLabel}</Text>
            </View>
          </View>

          <Pressable
            onPress={handleConfirmAndSave}
            style={({ pressed }) => [styles.confirmBtn, pressed && styles.confirmBtnPressed]}
          >
            <Check size={18} color={COLORS.textPrimary} strokeWidth={2.6} />
            <Text style={styles.confirmBtnText}>Confirm & Save Expense</Text>
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>

      <CategoryPickerModal
        visible={categoryModalVisible}
        selected={category}
        onSelect={setCategory}
        onClose={() => setCategoryModalVisible(false)}
      />

      <DatePickerModal
        visible={dateModalVisible}
        currentDate={date}
        onSelect={setDate}
        onClose={() => setDateModalVisible(false)}
      />

      <ReceiptPreviewModal
        visible={previewModalVisible}
        uri={extracted.receiptUri}
        merchantName={merchantName}
        onClose={() => setPreviewModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: Platform.OS === 'android' ? SPACING.md : SPACING.xs,
    paddingBottom: SPACING.md,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  backBtn: {
    padding: 4,
  },
  topBarTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  thumbWrap: {
    width: 42,
    height: 46,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#334139',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
  },
  errorText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.danger,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xxl,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  merchantInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    paddingVertical: 4,
    paddingRight: SPACING.sm,
  },
  editIconBtn: {
    padding: 4,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  metaCol: {
    flex: 1,
  },
  metaColRight: {
    alignItems: 'flex-start',
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  dateText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accentDark,
  },
  itemsHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  itemsCountLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  itemsList: {
    marginBottom: SPACING.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: SPACING.sm,
  },
  itemNameInput: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '500',
    color: COLORS.textPrimary,
    paddingVertical: 4,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 10,
    height: 40,
    width: 104,
  },
  dollarSign: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  priceInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'right',
    paddingVertical: 0,
  },
  deleteBtn: {
    padding: 6,
  },
  itemDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  addItemText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.accentDark,
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: SPACING.xs,
  },
  helperText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  bottomBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.OS === 'android' ? SPACING.lg : SPACING.sm,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.8,
  },
  itemCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingBottom: 6,
  },
  itemCountBadgeText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.accentDark,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    height: 54,
    borderRadius: RADII.lg,
  },
  confirmBtnPressed: {
    opacity: 0.88,
  },
  confirmBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  pressed: {
    opacity: 0.72,
  },
});
