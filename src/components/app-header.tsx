import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { STRINGS } from '@/constants/strings';

function greetingForNow(): string {
  const hour = new Date().getHours();
  if (hour < 12) return STRINGS.greetings.morning;
  if (hour < 17) return STRINGS.greetings.afternoon;
  return STRINGS.greetings.evening;
}

/**
 * Shared screen header: brand monogram + a single-line, time-aware greeting.
 * One line always (numberOfLines) — the header never reflows or wraps.
 */
export function AppHeader({ right }: { right?: ReactNode }) {
  return (
    <View className="h-16 flex-row items-center gap-3 px-5">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-ink">
        <Text className="text-sm font-bold text-inverse">K</Text>
      </View>
      <Text
        numberOfLines={1}
        className="flex-1 text-lg font-semibold tracking-tight text-ink"
      >
        {greetingForNow()}
      </Text>
      {right}
    </View>
  );
}
