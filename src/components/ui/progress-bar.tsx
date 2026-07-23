import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useTimingFraction } from '@/hooks/use-timing-fraction';

interface ProgressBarProps {
  /** 0–1 fraction of the track to fill. */
  fraction: number;
  color: string;
}

/** Animated horizontal progress bar (US-08 category breakdown). */
export function ProgressBar({ fraction, color }: ProgressBarProps) {
  const progress = useTimingFraction(fraction);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View className="h-2 overflow-hidden rounded-full bg-raised">
      {/* Style-only: NativeWind classes don't apply to Reanimated components on web. */}
      <Animated.View
        style={[fillStyle, { height: '100%', borderRadius: 999, backgroundColor: color }]}
      />
    </View>
  );
}
