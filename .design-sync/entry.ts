/**
 * Design-sync bundle entry: the Kharche design-system surface.
 * Only clean, presentational components — nothing store-coupled.
 * Relative imports on purpose: tsc emits them unresolved into the .d.ts
 * tree, and `@/` aliases would break the converter's type discovery.
 */
export { Button } from '../src/components/ui/button';
export { Card } from '../src/components/ui/card';
export { Sheet } from '../src/components/ui/sheet';
export { LabeledInput } from '../src/components/ui/labeled-input';
export { EmptyState } from '../src/components/ui/empty-state';
export { SectionLabel } from '../src/components/ui/section-label';
export { ProgressBar } from '../src/components/ui/progress-bar';
export { PressableScale } from '../src/components/ui/pressable-scale';
export { AmountText, AnimatedAmount } from '../src/components/ui/amount-text';
export { Screen } from '../src/components/ui/screen';
export { AppHeader } from '../src/components/app-header';

// Context required by Screen/Sheet/AppHeader previews (safe-area insets).
export { SafeAreaProvider } from 'react-native-safe-area-context';
