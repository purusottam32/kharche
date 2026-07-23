import { AmountText, AppHeader, Screen, SectionLabel } from 'kharche';

export const HomeLayout = () => (
  <div style={{ width: 390, height: 700, display: 'flex' }}>
    <Screen>
      <AppHeader />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 32 }}>
        <SectionLabel>Today's Kharcha</SectionLabel>
        <AmountText value={180} className="text-6xl font-bold tracking-tighter text-ink" />
        <span className="text-base text-ink-soft">You’re keeping it light today, yaar.</span>
      </div>
    </Screen>
  </div>
);
