import { AmountText, Card, SectionLabel } from 'kharche';

export const SpendSummary = () => (
  <div style={{ width: 340 }}>
    <Card>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <SectionLabel>Total Spend (This Week)</SectionLabel>
        <AmountText value={1840} className="text-4xl font-bold tracking-tighter text-ink" />
        <span className="text-xs text-ink-muted">₹12,460 all-time · 87 entries</span>
      </div>
    </Card>
  </div>
);

export const GroupedRows = () => (
  <div style={{ width: 340 }}>
    <Card>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="flex-row items-center justify-between py-3" style={{ display: 'flex' }}>
          <span className="text-base font-semibold text-ink">Maggi at canteen</span>
          <AmountText value={-120} className="text-base font-semibold text-ink" />
        </div>
        <div className="h-px bg-line-soft" />
        <div className="flex-row items-center justify-between py-3" style={{ display: 'flex' }}>
          <span className="text-base font-semibold text-ink">Auto to campus</span>
          <AmountText value={-60} className="text-base font-semibold text-ink" />
        </div>
      </div>
    </Card>
  </div>
);
