import * as Haptics from 'expo-haptics';
import type { PropsWithChildren } from 'react';
import {
  Pressable,
  View,
  type AccessibilityRole,
  type AccessibilityState,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const PRESSED_SCALE = 0.96;
const SPRING = { damping: 18, stiffness: 420 } as const;

/** Haptic strength for the press: selection tick, or light/medium impact. */
export type PressHaptic = boolean | 'selection' | 'light' | 'medium';

function fireHaptic(haptic: PressHaptic): void {
  if (haptic === 'light') {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } else if (haptic === 'medium') {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } else {
    void Haptics.selectionAsync();
  }
}

interface PressableScaleProps extends PropsWithChildren {
  onPress: () => void;
  /** Visual classes — applied to the animated container, not the hit area. */
  className?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  /** Fire a haptic on press: true/'selection' for a tick, 'light'/'medium' for impact. */
  haptic?: PressHaptic;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  hitSlop?: number;
}

/**
 * The one press interaction of the design system: content springs down to
 * 96% while touched. Physical, quick, never bouncy.
 *
 * Visual className lives on a plain inner View — NativeWind classes do not
 * apply to Reanimated components on web.
 */
export function PressableScale({
  onPress,
  className,
  style,
  disabled = false,
  haptic = false,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  hitSlop,
  children,
}: PressableScaleProps) {
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * (1 - PRESSED_SCALE) }],
  }));

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState ?? { disabled }}
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => {
        pressed.value = withSpring(1, SPRING);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, SPRING);
      }}
      onPress={() => {
        if (haptic) fireHaptic(haptic);
        onPress();
      }}
    >
      <Animated.View style={animatedStyle}>
        <View className={className} style={style}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}
