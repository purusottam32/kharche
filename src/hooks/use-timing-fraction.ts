import { useEffect } from 'react';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

const DEFAULT_DURATION_MS = 600;

/** Shared value that eases 0 → `fraction` (clamped to [0,1]) whenever it changes. */
export function useTimingFraction(fraction: number): SharedValue<number> {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(Math.min(Math.max(fraction, 0), 1), {
      duration: DEFAULT_DURATION_MS,
    });
  }, [fraction, progress]);

  return progress;
}
