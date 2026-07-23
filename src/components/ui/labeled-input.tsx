import { forwardRef } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { SectionLabel } from '@/components/ui/section-label';
import { colors } from '@/theme/colors';

interface LabeledInputProps extends TextInputProps {
  label: string;
}

/** Form field with an uppercase micro-label — flat well on the paper surface. */
export const LabeledInput = forwardRef<TextInput, LabeledInputProps>(function LabeledInput(
  { label, ...inputProps },
  ref,
) {
  return (
    <View className="gap-2">
      <SectionLabel>{label}</SectionLabel>
      <TextInput
        ref={ref}
        placeholderTextColor={colors.inkMuted}
        selectionColor={colors.accent}
        className="min-h-[52px] rounded-2xl border border-line bg-bg px-4 py-3 text-base text-ink"
        {...inputProps}
      />
    </View>
  );
});
