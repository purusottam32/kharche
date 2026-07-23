import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';

import { STRINGS } from '@/constants/strings';
import { distinctPeople, sumAmounts, unsettledOfType, useLendingStore } from '@/features/lending/store';
import { todayKey } from '@/lib/dates';
import { formatINR } from '@/lib/format';
import { useSettingsStore } from '@/store/settings';
import { colors } from '@/theme/colors';

/**
 * In-app companion to the 8 PM push (US-07): shown while unsettled 'taken'
 * dues exist, dismissible for the current day only.
 */
export function OweBanner() {
  const lendings = useLendingStore((s) => s.lendings);
  const reminderDismissedOn = useSettingsStore((s) => s.reminderDismissedOn);
  const dismissReminderFor = useSettingsStore((s) => s.dismissReminderFor);

  const owed = unsettledOfType(lendings, 'taken');
  if (owed.length === 0 || reminderDismissedOn === todayKey()) return null;

  return (
    <View
      className="flex-row items-center gap-3 rounded-card border border-line p-4"
      style={{ backgroundColor: colors.negativeTint }}
    >
      <Ionicons name="notifications-outline" size={20} color={colors.negative} />
      <Text className="flex-1 text-sm font-medium leading-5 text-ink">
        {STRINGS.lending.bannerTitle(formatINR(sumAmounts(owed)), distinctPeople(owed))}
      </Text>
      <PressableScale
        accessibilityLabel={STRINGS.lending.bannerDismiss}
        onPress={() => dismissReminderFor(todayKey())}
        hitSlop={8}
        className="h-8 w-8 items-center justify-center rounded-full bg-surface"
      >
        <Ionicons name="close" size={16} color={colors.inkSoft} />
      </PressableScale>
    </View>
  );
}
