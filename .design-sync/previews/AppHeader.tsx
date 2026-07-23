import { AppHeader, PressableScale } from 'kharche';

export const Default = () => (
  <div style={{ width: 390 }}>
    <AppHeader />
  </div>
);

export const WithAction = () => (
  <div style={{ width: 390 }}>
    <AppHeader
      right={
        <PressableScale
          accessibilityLabel="Add"
          onPress={() => {}}
          className="rounded-chip border border-line bg-surface px-4 py-2"
        >
          <span className="text-sm font-semibold text-ink">Add</span>
        </PressableScale>
      }
    />
  </div>
);
