import { useEffect, useRef, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { formatINR } from '@/lib/format';

/** Tabular figures so amounts align and never jitter while animating. */
const NUMERIC_STYLE: TextStyle = { fontVariant: ['tabular-nums'] };

interface AmountTextProps {
  value: number;
  className?: string;
  style?: StyleProp<TextStyle>;
}

/** The canonical way to render money: INR-grouped, tabular figures. */
export function AmountText({ value, className, style }: AmountTextProps) {
  return (
    <Text className={className} style={[NUMERIC_STYLE, style]}>
      {formatINR(value)}
    </Text>
  );
}

const COUNT_UP_MS = 500;

/**
 * AmountText that counts from its previous value to the new one with an
 * ease-out curve — totals feel alive without ever being inaccurate: the
 * animation always lands exactly on the true value.
 */
export function AnimatedAmount({ value, className, style }: AmountTextProps) {
  const [display, setDisplay] = useState(value);
  const animatedFrom = useRef(value);

  useEffect(() => {
    const from = animatedFrom.current;
    if (from === value) return;
    animatedFrom.current = value;

    const startedAt = Date.now();
    let frame: number;
    const tick = () => {
      const t = Math.min((Date.now() - startedAt) / COUNT_UP_MS, 1);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(t < 1 ? Math.round(from + (value - from) * eased) : value);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <AmountText value={display} className={className} style={style} />;
}
