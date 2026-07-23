import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SectionLabel } from '@/components/ui/section-label';

interface SheetProps extends PropsWithChildren {
  visible: boolean;
  title: string;
  onClose: () => void;
}

/**
 * Bottom sheet built on the native Modal: slide animation, dimmed backdrop,
 * tap-outside + hardware-back to dismiss, keyboard-safe on both platforms.
 */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end"
      >
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0 bg-black/40"
        />
        <View
          className="w-full max-w-2xl self-center rounded-t-sheet bg-surface px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-5 h-1 w-10 self-center rounded-full bg-line" />
          <SectionLabel className="mb-5 text-center">{title}</SectionLabel>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
