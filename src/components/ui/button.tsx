import Ionicons from '@expo/vector-icons/Ionicons';
import { Text } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors } from '@/theme/colors';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

const containerClasses: Record<ButtonVariant, string> = {
  primary: 'bg-ink',
  secondary: 'bg-surface border border-line',
  ghost: 'bg-transparent',
};

const labelClasses: Record<ButtonVariant, string> = {
  primary: 'text-inverse',
  secondary: 'text-ink',
  ghost: 'text-ink-soft',
};

const iconColors: Record<ButtonVariant, string> = {
  primary: colors.inverse,
  secondary: colors.ink,
  ghost: colors.inkSoft,
};

/** Pill buttons, flat by design — the primary action is the one ink-filled element. */
export function Button({ label, onPress, variant = 'primary', disabled = false, icon }: ButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      className={`min-h-[52px] flex-row items-center justify-center gap-2 rounded-chip px-6 ${
        containerClasses[variant]
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <Text className={`text-base font-semibold ${labelClasses[variant]}`}>{label}</Text>
      {icon ? <Ionicons name={icon} size={18} color={iconColors[variant]} /> : null}
    </PressableScale>
  );
}
