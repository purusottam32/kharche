# Kharche — Design System (Master)

Global source of truth for all UI work. Page-specific overrides live in `design-system/pages/` (a page file, if present, wins over this one).

## Identity

- **Product**: Kharche — personal expense + friend-lending tracker for Indian students.
- **Style**: Minimal aesthetic (Swiss-leaning). Warm paper canvas, near-black ink, hairline borders, flat surfaces. **No shadows, no glows, no gradients.**
- **Mode**: Light only (`userInterfaceStyle: "light"`). Splash stays dark navy (white brand glyph asset).
- **Color has meaning**: green = money in, red = money out, one deep-saffron accent used sparingly (cursor/selection, notification color). Everything else is monochrome ink.

## Tokens

Single source: `src/theme/palette.js` → typed via `src/theme/colors.ts` → Tailwind names in `tailwind.config.js`.

| Token (tw) | Value | Use |
|---|---|---|
| `bg` | `#FAFAF7` | Screen canvas (warm paper) |
| `surface` | `#FFFFFF` | Cards, tab bar, sheets |
| `raised` | `#F1F1EC` | Wells, avatar/icon circles, chart tracks, inactive bars |
| `line` / `line-soft` | `#E5E5DF` / `#EFEFE9` | Hairline borders / list separators |
| `ink` | `#1B1B18` | Primary text, primary buttons, active states |
| `ink-soft` | `#63635B` | Secondary text (≥4.5:1 on paper) |
| `ink-muted` | `#8A8A80` | Micro-labels, placeholders (≥3:1) |
| `inverse` | `#FAFAF7` | Text/icons on ink fills |
| `accent` | `#C2410C` | Brand accent — selection color, notifications. Sparingly. |
| `positive` / `negative` | `#15803D` / `#B91C1C` | Money in / money out (+ 7–8% alpha tints in palette) |
| cat colors | food `#C2410C`, transport `#0E7490`, study `#4F46E5`, fun `#9333EA`, clothes `#DB2777`, other `#57534E` | Category icons & progress fills only |

Radii: `card` 20px · `sheet` 28px (top) · `chip` pill. Spacing on the 4pt grid; screens use `px-5`.

## Typography

System font (SF/Roboto via RN default). Hierarchy by weight, not decoration:

- Hero amounts: `text-6xl font-bold tracking-tighter text-ink` (tabular figures via `AmountText`)
- Card amounts: `text-4xl font-bold tracking-tighter`
- Titles/rows: `text-base font-semibold text-ink`
- Micro-labels: `SectionLabel` — `text-xs font-semibold uppercase tracking-widest text-ink-muted`
- Body/secondary: `text-sm`/`text-base` `text-ink-soft`
- Never use `font-extrabold`; semibold/bold carry all hierarchy.

## Components (canonical patterns)

- **Card**: `rounded-card border border-line bg-surface p-4`, flat. No elevation.
- **Button**: pill (`rounded-chip`), min-h 52. Primary = `bg-ink text-inverse`; secondary = `bg-surface border-line`; ghost = text only. Disabled = `opacity-40`.
- **List rows** (expenses): borderless, `py-3.5`, separated by `h-px bg-line-soft` hairlines — not cards.
- **Chips**: selected = `bg-ink border-ink text-inverse`; unselected = `bg-surface border-line text-ink-soft`.
- **Sheet**: white, `rounded-t-sheet`, handle `bg-line`, backdrop `bg-black/40`.
- **Inputs**: `bg-bg border-line rounded-2xl`, min-h 52, selection color = accent, placeholder = ink-muted.
- **Tab bar**: `bg-surface border-t border-line`; active tab = `bg-raised` circle + ink icon; center add = `bg-ink` circle + inverse icon, flat.
- **Icons**: Ionicons only — **never emojis**. Outline family at rest, filled for active tabs. Category icons render in their category color inside `bg-raised` circles.
- **Charts**: today's bar = ink, other bars = raised; progress fills = category color on raised track.
- **Motion**: `PressableScale` (0.96 spring) is the only press effect; `FadeInDown` 250–400ms staggered (≤80ms steps) for screen/list entrances; count-up 500ms for amounts; `ZoomIn` spring for the center add button on launch. Nothing decorative beyond these.
- **Sound** (`src/lib/sound.ts`): three tiny synthesized WAVs, quiet by design — `open` (app launch welcome), `pop` (entry saved), `chime` (lending settled). Respects the iOS silent switch, mixes with user audio, fails silent.
- **Haptics**: selection tick on ordinary presses, `medium` impact on the center add button, notification success/error on save outcomes.
- **Reanimated + web caveat**: NativeWind `className` does NOT apply to `Animated.*` components on web — always keep visual classes on a plain inner `View` and give Animated wrappers style-only props.

## Anti-patterns (do not reintroduce)

- Shadows/glows/elevation on any surface or button
- Emojis as icons or in UI copy
- Pure-black `#000` or saturated brand colors for text
- Color as decoration — chromatic color must mean money in/out or a category
- Mixed radii or off-grid spacing
