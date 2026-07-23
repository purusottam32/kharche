import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { LabeledInput } from '@/components/ui/labeled-input';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Sheet } from '@/components/ui/sheet';
import { LIMITS } from '@/constants/limits';
import { STRINGS } from '@/constants/strings';
import { useLendingStore } from '@/features/lending/store';
import { playSound } from '@/lib/sound';
import { normalizeNote, validateAmount } from '@/lib/validation';
import { colors } from '@/theme/colors';
import type { LendingType } from '@/types/models';

interface LendingEntrySheetProps {
  visible: boolean;
  onClose: () => void;
}

const TYPE_OPTIONS: { type: LendingType; label: string; color: string }[] = [
  { type: 'given', label: STRINGS.lending.given, color: colors.positive },
  { type: 'taken', label: STRINGS.lending.taken, color: colors.negative },
];

/** Record money given to or taken from a friend (US-04, US-05). */
export function LendingEntrySheet({ visible, onClose }: LendingEntrySheetProps) {
  const addLending = useLendingStore((s) => s.addLending);
  const [type, setType] = useState<LendingType>('given');
  const [personName, setPersonName] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  const handleSave = () => {
    if (submittedRef.current) return; // Guards double-tap creating duplicate entries.
    const name = personName.trim().slice(0, LIMITS.nameMaxLength);
    if (!name) {
      setError(STRINGS.validation.invalidName);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const validated = validateAmount(amountRaw);
    if (!validated.ok) {
      setError(validated.error);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    submittedRef.current = true;
    addLending({
      personName: name,
      amount: validated.amount,
      type,
      note: normalizeNote(note),
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playSound('pop');
    onClose();
  };

  return (
    <Sheet visible={visible} title={STRINGS.lending.addEntry} onClose={onClose}>
      <View className="gap-5">
        <View className="flex-row gap-2 rounded-2xl border border-line bg-bg p-1.5">
          {TYPE_OPTIONS.map((option) => {
            const isSelected = option.type === type;
            return (
              <View key={option.type} className="flex-1">
                <PressableScale
                  haptic
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setType(option.type)}
                  className={`min-h-[44px] items-center justify-center rounded-xl ${
                    isSelected ? 'border border-line bg-surface' : ''
                  }`}
                >
                  <Text
                    className="text-sm font-semibold"
                    style={{ color: isSelected ? option.color : colors.inkSoft }}
                  >
                    {option.label}
                  </Text>
                </PressableScale>
              </View>
            );
          })}
        </View>

        <LabeledInput
          label={STRINGS.lending.nameLabel}
          value={personName}
          onChangeText={(text) => {
            setPersonName(text);
            if (error) setError(null);
          }}
          placeholder={STRINGS.lending.namePlaceholder}
          maxLength={LIMITS.nameMaxLength}
          autoFocus
          autoCapitalize="words"
        />

        <LabeledInput
          label={STRINGS.lending.amountLabel}
          value={amountRaw}
          onChangeText={(text) => {
            setAmountRaw(text);
            if (error) setError(null);
          }}
          placeholder={STRINGS.kharcha.amountPlaceholder}
          keyboardType="decimal-pad"
          maxLength={9}
        />

        <LabeledInput
          label={STRINGS.lending.noteLabel}
          value={note}
          onChangeText={setNote}
          placeholder={STRINGS.lending.notePlaceholder}
          maxLength={LIMITS.noteMaxLength}
        />

        {error ? <Text className="text-sm text-negative">{error}</Text> : null}

        <Button
          label={STRINGS.kharcha.save}
          onPress={handleSave}
          disabled={personName.trim().length === 0 || amountRaw.trim().length === 0}
        />
      </View>
    </Sheet>
  );
}
