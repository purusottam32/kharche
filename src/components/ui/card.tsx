import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

interface CardProps extends PropsWithChildren {
  className?: string;
}

/** Flat surface: white card on the paper canvas, hairline border, no shadow. */
export function Card({ children, className = '' }: CardProps) {
  return (
    <View className={`rounded-card border border-line bg-surface p-4 ${className}`}>
      {children}
    </View>
  );
}
