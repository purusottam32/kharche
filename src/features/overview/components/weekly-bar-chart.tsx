import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useTimingFraction } from '@/hooks/use-timing-fraction';
import { dayKey, lastNDays } from '@/lib/dates';
import { formatINRCompact } from '@/lib/format';
import { colors } from '@/theme/colors';
import type { Expense } from '@/types/models';

const DAYS = 7;
const BAR_AREA_HEIGHT = 128;

interface BarProps {
  fraction: number;
  isToday: boolean;
}

function Bar({ fraction, isToday }: BarProps) {
  const height = useTimingFraction(fraction);

  const barStyle = useAnimatedStyle(() => ({
    height: Math.max(height.value * BAR_AREA_HEIGHT, 4),
  }));

  return (
    // Style-only: NativeWind classes don't apply to Reanimated components on web.
    <Animated.View
      style={[
        barStyle,
        {
          width: '100%',
          borderRadius: 8,
          backgroundColor: isToday ? colors.ink : colors.surfaceRaised,
        },
      ]}
    />
  );
}

/** Daily spending for the last 7 days (US-08) — plain Views, no chart library. */
export function WeeklyBarChart({ expenses }: { expenses: Expense[] }) {
  const slots = lastNDays(DAYS);
  const totalsByDay = new Map(slots.map((slot) => [slot.key, 0]));
  for (const expense of expenses) {
    const key = dayKey(new Date(expense.date));
    const current = totalsByDay.get(key);
    if (current !== undefined) totalsByDay.set(key, current + expense.amount);
  }
  const totals = slots.map((slot) => totalsByDay.get(slot.key) ?? 0);
  const max = Math.max(...totals, 1);
  const todayIndex = DAYS - 1;

  return (
    <View className="flex-row items-end gap-2">
      {slots.map((slot, index) => {
        const amount = totals[index];
        const isToday = index === todayIndex;
        return (
          <View key={slot.key} className="flex-1 items-center gap-1.5">
            <Text className="text-[10px] font-semibold text-ink-muted">
              {amount > 0 ? formatINRCompact(amount) : ''}
            </Text>
            <View className="w-full justify-end" style={{ height: BAR_AREA_HEIGHT }}>
              <Bar fraction={amount / max} isToday={isToday} />
            </View>
            <Text
              className={`text-[10px] font-bold tracking-widest ${
                isToday ? 'text-ink' : 'text-ink-muted'
              }`}
            >
              {slot.label.toUpperCase()}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
