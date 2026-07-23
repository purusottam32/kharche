import { Text, View } from 'react-native';

import { AnimatedAmount } from '@/components/ui/amount-text';
import { STRINGS } from '@/constants/strings';
import { sumAmounts, unsettledOfType, useLendingStore } from '@/features/lending/store';
import { colors } from '@/theme/colors';

interface SummaryCardProps {
  label: string;
  amount: number;
  color: string;
}

function SummaryCard({ label, amount, color }: SummaryCardProps) {
  return (
    <View className="flex-1 gap-1 rounded-card border border-line bg-surface p-4">
      <Text className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        {label}
      </Text>
      <AnimatedAmount value={amount} className="text-xl font-bold" style={{ color }} />
    </View>
  );
}

/**
 * "You Owe" / "To Receive" cards (US-09). Reads the store directly so they
 * update in real time on every screen they're mounted on.
 */
export function LendingSummaryCards() {
  const lendings = useLendingStore((s) => s.lendings);
  const totalOwed = sumAmounts(unsettledOfType(lendings, 'taken'));
  const totalReceivable = sumAmounts(unsettledOfType(lendings, 'given'));

  return (
    <View className="flex-row gap-3">
      <SummaryCard label={STRINGS.lending.youOwe} amount={totalOwed} color={colors.negative} />
      <SummaryCard
        label={STRINGS.lending.toReceive}
        amount={totalReceivable}
        color={colors.positive}
      />
    </View>
  );
}
