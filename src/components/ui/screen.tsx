import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Base screen container: paper background + top safe-area padding.
 * Content is centered in a readable max-width column on tablet/desktop.
 * Bottom inset is handled by the tab bar.
 */
export function Screen({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <View className="w-full max-w-2xl flex-1 self-center">{children}</View>
    </View>
  );
}
