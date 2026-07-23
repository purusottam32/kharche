import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/section-label';
import { Sheet } from '@/components/ui/sheet';
import { DEFAULT_CATEGORY } from '@/constants/categories';
import { LIMITS } from '@/constants/limits';
import { STRINGS } from '@/constants/strings';
import { CategoryChips } from '@/features/expenses/components/category-chips';
import { useExpensesStore } from '@/features/expenses/store';
import { playSound } from '@/lib/sound';
import { normalizeNote, validateAmount } from '@/lib/validation';
import { colors } from '@/theme/colors';
import type { CategoryId } from '@/types/models';

interface ExpenseEntrySheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * The 10-second entry flow (US-01): amount keypad auto-focused on open,
 * one-tap category (Food pre-selected), optional note, save.
 */
export function ExpenseEntrySheet({ visible, onClose }: ExpenseEntrySheetProps) {
  const addExpense = useExpensesStore((s) => s.addExpense);
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState<CategoryId>(DEFAULT_CATEGORY);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  const handleSave = () => {
    if (submittedRef.current) return; // Guards double-tap creating duplicate entries.
    const validated = validateAmount(amountRaw);
    if (!validated.ok) {
      setError(validated.error);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    submittedRef.current = true;
    addExpense({
      amount: validated.amount,
      category,
      note: normalizeNote(note),
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playSound('pop');
    onClose();
  };

  return (
    <Sheet visible={visible} title={STRINGS.kharcha.addExpense} onClose={onClose}>
      <View className="gap-6">
        <View className="flex-row items-center justify-center gap-1 py-2">
          <Text className="text-4xl font-semibold text-ink-muted">₹</Text>
          <TextInput
            autoFocus
            keyboardType="decimal-pad"
            maxLength={9}
            value={amountRaw}
            onChangeText={(text) => {
              setAmountRaw(text);
              if (error) setError(null);
            }}
            placeholder={STRINGS.kharcha.amountPlaceholder}
            placeholderTextColor={colors.inkMuted}
            selectionColor={colors.accent}
            className="min-w-[64px] text-center text-5xl font-bold tracking-tighter text-ink"
            accessibilityLabel={STRINGS.kharcha.addExpense}
          />
        </View>
        {error ? <Text className="text-center text-sm text-negative">{error}</Text> : null}

        <View className="gap-2.5">
          <SectionLabel>{STRINGS.kharcha.categoryLabel}</SectionLabel>
          <CategoryChips selected={category} onSelect={setCategory} />
        </View>

        <View className="min-h-[52px] flex-row items-center gap-2.5 rounded-2xl border border-line bg-bg px-4">
          <Ionicons name="create-outline" size={18} color={colors.inkMuted} />
          <TextInput
            value={note}
            onChangeText={setNote}
            maxLength={LIMITS.noteMaxLength}
            placeholder={STRINGS.kharcha.notePlaceholder}
            placeholderTextColor={colors.inkMuted}
            selectionColor={colors.accent}
            className="flex-1 py-3 text-base text-ink"
            accessibilityLabel={STRINGS.kharcha.noteLabel}
          />
        </View>

        <Button
          label={STRINGS.kharcha.save}
          icon="checkmark-circle-outline"
          onPress={handleSave}
          disabled={amountRaw.trim().length === 0}
        />
      </View>
    </Sheet>
  );
}
