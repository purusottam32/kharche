import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { AnimatedAmount } from '@/components/ui/amount-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { SectionLabel } from '@/components/ui/section-label';
import { STRINGS } from '@/constants/strings';
import { sumExpenses, weekTotals } from '@/features/expenses/selectors';
import { useExpensesStore } from '@/features/expenses/store';
import { LendingSummaryCards } from '@/features/lending/components/lending-summary-cards';
import { TopCategories } from '@/features/overview/components/top-categories';
import { WeeklyBarChart } from '@/features/overview/components/weekly-bar-chart';
import { formatINR } from '@/lib/format';
import { colors } from '@/theme/colors';

/** Week-over-week badge: spending less is celebrated in green, more stays a calm red. */
function TrendBadge({ thisWeek, prevWeek }: { thisWeek: number; prevWeek: number }) {
  if (prevWeek <= 0) return null;
  const change = Math.round(((thisWeek - prevWeek) / prevWeek) * 100);
  if (change === 0) return null;
  const down = change < 0;
  const color = down ? colors.positive : colors.negative;
  return (
    <View
      className="flex-row items-center gap-1 rounded-chip px-3 py-1.5"
      style={{ backgroundColor: down ? colors.positiveTint : colors.negativeTint }}
    >
      <Ionicons name={down ? 'trending-down' : 'trending-up'} size={14} color={color} />
      <Text className="text-xs font-semibold" style={{ color }}>
        {Math.abs(change)}%
      </Text>
    </View>
  );
}

export default function OverviewScreen() {
  const expenses = useExpensesStore((s) => s.expenses);
  const totalSpent = sumExpenses(expenses);
  const { thisWeek, prevWeek } = weekTotals(expenses);

  return (
    <Screen>
      <AppHeader />
      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-28"
        showsVerticalScrollIndicator={false}
      >
        {expenses.length === 0 ? (
          <EmptyState
            icon="bar-chart-outline"
            title={STRINGS.overview.emptyTitle}
            subtitle={STRINGS.overview.emptySubtitle}
          />
        ) : (
          <>
            <Animated.View entering={FadeInDown.duration(350)}>
              <Card>
                <View className="gap-4">
                  <View className="flex-row items-start justify-between">
                    <View className="gap-1">
                      <SectionLabel>{STRINGS.overview.weeklySpend}</SectionLabel>
                      <AnimatedAmount
                        value={thisWeek}
                        className="text-4xl font-bold tracking-tighter text-ink"
                      />
                      <Text className="text-xs text-ink-muted">
                        {STRINGS.overview.allTime(formatINR(totalSpent), expenses.length)}
                      </Text>
                    </View>
                    <TrendBadge thisWeek={thisWeek} prevWeek={prevWeek} />
                  </View>
                  <WeeklyBarChart expenses={expenses} />
                </View>
              </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(350).delay(80)}>
              <View className="gap-4">
                <SectionLabel className="pt-2">{STRINGS.overview.topCategories}</SectionLabel>
                <TopCategories expenses={expenses} />
              </View>
            </Animated.View>
          </>
        )}

        <Animated.View entering={FadeInDown.duration(350).delay(160)}>
          <View className="gap-4">
            <SectionLabel className="pt-2">{STRINGS.overview.lendingSummary}</SectionLabel>
            <LendingSummaryCards />
          </View>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}
