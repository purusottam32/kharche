import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { colors } from '@/theme/colors';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 px-10 py-16">
      <View className="h-20 w-20 items-center justify-center rounded-full bg-raised">
        <Ionicons name={icon} size={32} color={colors.inkMuted} />
      </View>
      <Text className="text-center text-lg font-semibold text-ink">{title}</Text>
      <Text className="text-center text-sm leading-5 text-ink-soft">{subtitle}</Text>
    </View>
  );
}
