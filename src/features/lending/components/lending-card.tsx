import * as Haptics from 'expo-haptics';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AmountText } from '@/components/ui/amount-text';
import { Card } from '@/components/ui/card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { STRINGS } from '@/constants/strings';
import { useLendingStore } from '@/features/lending/store';
import { formatShortDate } from '@/lib/dates';
import { playSound } from '@/lib/sound';
import { colors } from '@/theme/colors';
import type { LendingEntry } from '@/types/models';

/**
 * One lending entry. Active cards carry a Settle button; settled cards are
 * visually muted (US-06). Amount is green for 'given', red for 'taken'.
 */
export function LendingCard({ entry }: { entry: LendingEntry }) {
  const settleLending = useLendingStore((s) => s.settleLending);
  const accent = entry.type === 'given' ? colors.positive : colors.negative;

  const handleSettle = () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playSound('chime');
    settleLending(entry.id);
  };

  return (
    <Animated.View entering={FadeInDown.duration(250)}>
      <Card className={entry.settled ? 'opacity-50' : ''}>
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-raised">
            <Text className="text-base font-bold text-ink">
              {entry.personName.trim().charAt(0).toUpperCase()}
            </Text>
          </View>

          <View className="flex-1 gap-0.5">
            <Text className="text-base font-semibold text-ink" numberOfLines={1}>
              {entry.personName}
            </Text>
            <Text className="text-xs text-ink-muted" numberOfLines={1}>
              {entry.settled && entry.settledAt
                ? `${STRINGS.lending.settledOn} ${formatShortDate(entry.settledAt)}`
                : formatShortDate(entry.date)}
              {entry.note ? ` · ${entry.note}` : ''}
            </Text>
          </View>

          <View className="items-end gap-2">
            <AmountText
              value={entry.amount}
              className="text-base font-semibold"
              style={{ color: accent }}
            />
            {!entry.settled ? (
              <PressableScale
                haptic
                accessibilityLabel={`${STRINGS.lending.settle} ${entry.personName}`}
                onPress={handleSettle}
                className="min-h-[32px] justify-center rounded-chip border border-line bg-surface px-4"
              >
                <Text className="text-xs font-semibold text-ink">{STRINGS.lending.settle}</Text>
              </PressableScale>
            ) : null}
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}
