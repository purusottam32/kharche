import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { AmountText } from '@/components/ui/amount-text';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { CATEGORIES } from '@/constants/categories';
import { sumExpenses } from '@/features/expenses/selectors';
import type { Expense } from '@/types/models';

/** One flat card of category rows with % share and an animated bar (US-08). */
export function TopCategories({ expenses }: { expenses: Expense[] }) {
  const total = sumExpenses(expenses);
  if (total <= 0) return null;

  const rows = CATEGORIES.map((category) => {
    const amount = sumExpenses(expenses.filter((expense) => expense.category === category.id));
    return { category, amount, fraction: amount / total };
  })
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return (
    <Card>
      <View className="gap-5">
        {rows.map(({ category, amount, fraction }) => (
          <View key={category.id} className="gap-3">
            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-raised">
                <Ionicons name={category.icon} size={18} color={category.color} />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-base font-semibold text-ink">{category.label}</Text>
                <AmountText value={amount} className="text-xs font-medium text-ink-soft" />
              </View>
              <Text className="text-xl font-bold tracking-tight text-ink">
                {Math.round(fraction * 100)}%
              </Text>
            </View>
            <ProgressBar fraction={fraction} color={category.color} />
          </View>
        ))}
      </View>
    </Card>
  );
}
