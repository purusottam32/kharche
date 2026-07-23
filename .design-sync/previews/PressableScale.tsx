import { PressableScale } from 'kharche';

export const PillButton = () => (
  <div style={{ display: 'flex', width: 'fit-content' }}>
    <PressableScale
      accessibilityLabel="Add"
      onPress={() => {}}
      className="flex-row items-center gap-1 rounded-chip border border-line bg-surface px-4 py-2.5"
    >
      <span className="text-sm font-semibold text-ink">Add</span>
    </PressableScale>
  </div>
);

export const CircularAction = () => (
  <div style={{ display: 'flex', width: 'fit-content' }}>
    <PressableScale
      accessibilityLabel="New Expense"
      onPress={() => {}}
      className="h-14 w-14 items-center justify-center rounded-full bg-ink"
    >
      <span className="text-2xl text-inverse" style={{ lineHeight: 1 }}>+</span>
    </PressableScale>
  </div>
);

export const SettleChip = () => (
  <div style={{ display: 'flex', width: 'fit-content' }}>
    <PressableScale
      accessibilityLabel="Settle"
      onPress={() => {}}
      className="min-h-[32px] items-center justify-center rounded-chip border border-line bg-surface px-4 py-1.5"
    >
      <span className="text-xs font-semibold text-ink">Settle</span>
    </PressableScale>
  </div>
);
