# design-sync notes — Kharche

- This is an Expo React Native app, not a packaged web DS. The converter cannot bundle `react-native` (Flow source) or NativeWind's className interop directly, so `.design-sync/build-web-dist.mjs` pre-builds a web-ready ESM dist first (`cfg.buildCmd`): react-native → react-native-web alias, `jsxImportSource: "nativewind"` (className → DOM on web), react/react-dom shimmed to window globals (CJS deps `require()` react, so externals don't work in ESM output), `.js` loader = jsx (Expo packages ship JSX in .js), stubs for `node:async_hooks` (expo-font SSR) plus `process`/`global` banner polyfills.
- Tailwind CSS is compiled by the pre-build via `.design-sync/tailwind.sync.js` → `.design-sync/dist/kharche.css` (`cfg.cssEntry`). It sets `important: true` so utilities beat react-native-web's runtime-injected default styles, and safelists the core utility vocabulary (token colors, spacing, flex, type scale) because the design agent composes with classes that static content-scanning wouldn't otherwise emit.
- `Screen`, `Sheet`, and `AppHeader` read safe-area insets → `cfg.provider = SafeAreaProvider` (also re-exported from the bundle entry).
- `SafeAreaProvider` is excluded from the component list (`componentSrcMap: null`) — it's context plumbing, not a design component.
- Store-coupled feature components (LendingCard, OweBanner, entry sheets, summary cards) are deliberately out of scope — they read Zustand stores directly and would misbehave in the design runtime. Scope = 11 presentational components + AnimatedAmount.
- RESOLVED (was a real bundle bug, not a capture artifact): reanimated animations froze at one frame of progress because `useAnimatedStyle` reactivity requires the worklets Babel plugin. The pre-build now runs `src/` + reanimated + worklets sources through `@babel/core` with `react-native-worklets/plugin` (see `workletsBabelPlugin` in build-web-dist.mjs). Without it, every animated style commits once and freezes — in real browsers too.

## Re-sync risks

- The web dist is NOT built by the app's own toolchain — `.design-sync/build-web-dist.mjs` re-implements Metro's role (RNW alias, nativewind jsx, worklets Babel). Upgrades to expo/react-native/reanimated/nativewind can silently change what this pre-build needs; re-run the smoke checks (a ProgressBar preview with a visible fill is the canary — if fills sit at ~0%, the worklets Babel pass regressed).
- `package.json` `"types"` field points at `.design-sync/dist/index.d.ts` (gitignored build output) — required for the converter's component discovery. A fresh clone must run `buildCmd` before the converter or discovery finds 0 components.
- The Tailwind safelist in `tailwind.sync.js` pregenerates the utility vocabulary the conventions header enumerates; if tokens are renamed in `tailwind.config.js`, both the safelist and `conventions.md` need the same rename.
- Component scope is pinned in `.design-sync/entry.ts` (11 components + SafeAreaProvider). New app components don't sync until added there (and to the previews).
- AppHeader's greeting is time-of-day dependent — capture pixels differ by session; grades key on sources, so this is only relevant when eyeballing sheets.

## Known render warns

- `[RENDER_THIN] Sheet.html: rendered height 0px` — benign. Sheet renders through RNW's Modal (fixed-position portal), so the measured layout box collapses; the screenshot shows the full sheet rendering correctly (scrim, handle, fields, save). Confirmed each sync from the review sheet.
