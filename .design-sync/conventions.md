# Kharche design conventions

Kharche is a minimal-aesthetic personal finance app (Indian student audience): warm paper canvas, near-black ink, hairline borders, **flat surfaces — never add shadows, glows, or gradients**. Components are React Native rendered via react-native-web; style your own layout glue with Tailwind utility classes (they work on plain `div`/`span` and on component `className` props).

## Setup

Wrap every screen in `SafeAreaProvider` (exported from this bundle). `Screen`, `Sheet`, and `AppHeader` read safe-area insets from it and throw without it:

```jsx
<SafeAreaProvider>
  <Screen>…</Screen>
</SafeAreaProvider>
```

## Styling vocabulary (Tailwind classes, compiled into styles.css)

| Family | Classes | Use |
|---|---|---|
| Canvas | `bg-bg` `bg-surface` `bg-raised` | paper page / white cards / wells & icon circles |
| Ink text | `text-ink` `text-ink-soft` `text-ink-muted` `text-inverse` | primary / secondary / micro-labels / on-ink |
| Semantic | `text-positive` `text-negative` `text-accent` | money in (green) / money out (red) / brand saffron, sparingly |
| Borders | `border-line` `border-line-soft` | hairline card borders / list separators (`h-px bg-line-soft`) |
| Radii | `rounded-card` (20px) `rounded-chip` (pill) `rounded-t-sheet` | cards / buttons & chips / bottom sheets |
| Type | `text-xs`…`text-6xl`, `font-medium|semibold|bold`, `tracking-tighter` (big amounts) `tracking-widest` (micro-labels) | never use heavier than `font-bold` |

Spacing is a 4pt grid (`gap-2`, `p-4`, `px-5` for screen gutters). Color always means something: green = money in, red = money out, one accent — everything else stays monochrome ink on paper.

## Component rules

- **All money renders through `AmountText`** (or `AnimatedAmount` for totals that change) — it applies Indian digit grouping (`₹9,99,999`) and tabular figures. Never hand-format currency.
- `Button` is the only ink-filled element on a screen; one primary per view. Variants: `primary` (ink pill), `secondary` (bordered), `ghost` (text).
- Micro-headings use `SectionLabel` (uppercase, tracking-widest, muted) — not styled spans.
- Custom tappables compose `PressableScale` (spring press feedback) with the pill/circle classes above.
- Lists are quiet rows separated by `h-px bg-line-soft` hairlines, not stacked cards; `Card` groups summaries.

## Where the truth lives

Read `styles.css` (imports `_ds_bundle.css` — tokens and all utilities) and each component's `.prompt.md` under `components/general/<Name>/` before styling; the `<Name>.d.ts` files are the exact prop contracts.

## Idiomatic example

```jsx
<SafeAreaProvider>
  <div className="bg-bg" style={{ padding: 20, maxWidth: 400 }}>
    <Card>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <SectionLabel>Total Spend (This Week)</SectionLabel>
        <AmountText value={1840} className="text-4xl font-bold tracking-tighter text-ink" />
        <span className="text-xs text-ink-muted">₹12,460 all-time · 87 entries</span>
      </div>
    </Card>
    <ProgressBar fraction={0.67} color="#C2410C" />
    <Button label="Save" onPress={() => {}} />
  </div>
</SafeAreaProvider>
```
