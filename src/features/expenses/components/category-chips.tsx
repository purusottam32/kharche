import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { CATEGORIES } from '@/constants/categories';
import { colors } from '@/theme/colors';
import type { CategoryId } from '@/types/models';

interface CategoryChipsProps {
  selected: CategoryId;
  onSelect: (id: CategoryId) => void;
}

/** Single-tap category pills — monochrome: selected fills with ink (US-03). */
export function CategoryChips({ selected, onSelect }: CategoryChipsProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {CATEGORIES.map((category) => {
        const isSelected = category.id === selected;
        return (
          <PressableScale
            key={category.id}
            haptic
            accessibilityLabel={category.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(category.id)}
            className={`min-h-[44px] flex-row items-center gap-1.5 rounded-chip border px-4 py-2 ${
              isSelected ? 'border-ink bg-ink' : 'border-line bg-surface'
            }`}
          >
            <Ionicons
              name={category.icon}
              size={15}
              color={isSelected ? colors.inverse : colors.inkSoft}
            />
            <Text
              className={`text-sm font-semibold ${isSelected ? 'text-inverse' : 'text-ink-soft'}`}
            >
              {category.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
