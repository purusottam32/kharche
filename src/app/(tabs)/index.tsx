import { FlatList, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { AnimatedAmount } from '@/components/ui/amount-text';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { SectionLabel } from '@/components/ui/section-label';
import { STRINGS } from '@/constants/strings';
import { ExpenseRow } from '@/features/expenses/components/expense-row';
import { filterToday, sumExpenses } from '@/features/expenses/selectors';
import { useExpensesStore } from '@/features/expenses/store';
import type { Expense } from '@/types/models';

/** Centered hero: label, counting amount, and a supportive one-liner — pure type, no ornament. */
function TodayHero({ total }: { total: number }) {
  return (
    <Animated.View entering={FadeInDown.duration(400)}>
      <View className="items-center gap-2 pb-10 pt-8">
        <SectionLabel>{STRINGS.kharcha.todayTotal}</SectionLabel>
        <AnimatedAmount
          value={total}
          className="text-6xl font-bold tracking-tighter text-ink"
        />
        <Text className="text-base text-ink-soft">{STRINGS.kharcha.spendQuip(total)}</Text>
      </View>
    </Animated.View>
  );
}

export default function KharchaScreen() {
  const expenses = useExpensesStore((s) => s.expenses);
  const todayExpenses = filterToday(expenses);
  const todayTotal = sumExpenses(todayExpenses);

  return (
    <Screen>
      <AppHeader />
      <FlatList<Expense>
        data={todayExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <ExpenseRow expense={item} index={index} />}
        ListHeaderComponent={
          <>
            <TodayHero total={todayTotal} />
            {todayExpenses.length > 0 ? (
              <SectionLabel className="pb-3">{STRINGS.kharcha.recentEntries}</SectionLabel>
            ) : null}
          </>
        }
        contentContainerClassName="px-5 pb-28 flex-grow"
        ItemSeparatorComponent={() => <View className="h-px bg-line-soft" />}
        ListEmptyComponent={
          <EmptyState
            icon="cafe-outline"
            title={STRINGS.kharcha.emptyTitle}
            subtitle={STRINGS.kharcha.emptySubtitle}
          />
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}
