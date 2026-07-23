import { AmountText } from 'kharche';

export const HeroTotal = () => (
  <AmountText value={180} className="text-6xl font-bold tracking-tighter text-ink" />
);

export const IndianGrouping = () => (
  <div style={{ display: 'grid', gap: 8 }}>
    <AmountText value={0} className="text-2xl font-bold text-ink" />
    <AmountText value={1234.5} className="text-2xl font-bold text-ink" />
    <AmountText value={999999} className="text-2xl font-bold text-ink" />
  </div>
);

export const SemanticColors = () => (
  <div style={{ display: 'grid', gap: 8 }}>
    <AmountText value={500} className="text-xl font-semibold text-positive" />
    <AmountText value={-200} className="text-xl font-semibold text-negative" />
    <AmountText value={-120} className="text-base font-semibold text-ink" />
  </div>
);
