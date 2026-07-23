import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AmountText } from '@/components/ui/amount-text';
import { getCategory } from '@/constants/categories';
import { formatTime } from '@/lib/dates';
import type { Expense } from '@/types/models';

/**
 * One entry as a quiet list row: category icon, note (or category), time —
 * amount in plain ink with a minus (US-02). Rows separate with hairlines, not cards.
 * Layout classes live on a plain View — NativeWind doesn't style Animated.View on web.
 */
export function ExpenseRow({ expense, index = 0 }: { expense: Expense; index?: number }) {
  const category = getCategory(expense.category);
  return (
    <Animated.View entering={FadeInDown.duration(250).delay(Math.min(index, 8) * 40)}>
      <View className="flex-row items-center gap-3 py-3.5">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-raised">
          <Ionicons name={category.icon} size={18} color={category.color} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="text-base font-semibold text-ink" numberOfLines={1}>
            {expense.note ?? category.label}
          </Text>
          <Text className="text-xs text-ink-muted">
            {formatTime(expense.date)} · {category.label}
          </Text>
        </View>
        <AmountText value={-expense.amount} className="text-base font-semibold text-ink" />
      </View>
    </Animated.View>
  );
}
