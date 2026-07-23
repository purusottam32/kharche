# Kharche 🪙

Student expense & lending tracker — a dark-first, offline-only mobile app for logging daily micro-spends, tracking peer lending, and getting a daily 8 PM nudge about unsettled dues. Built from `Kharche_PRD_v1.0`.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | React Native 0.86 · Expo SDK 57 · TypeScript (strict) |
| Routing | Expo Router (typed routes) — tabs: Kharcha / Lending / Overview |
| Styling | NativeWind 4 (Tailwind tokens in `tailwind.config.js`) |
| State | Zustand + `persist` middleware |
| Storage | AsyncStorage behind an MMKV-shaped adapter (`src/lib/storage.ts`) |
| Notifications | expo-notifications — local daily trigger, no server |
| Charts | Plain Views + Reanimated (no chart library) |

React Compiler is enabled (`app.json → experiments.reactCompiler`), so components are auto-memoized — do not add manual `memo`/`useMemo` unless profiling says otherwise.

## Run it

```bash
npm install
npm start          # Expo Go / dev client
npm run android    # launch on Android
npm run lint       # ESLint
npx tsc --noEmit   # type check
```

## Architecture

```
src/
  app/                     # Expo Router routes (thin — screens compose features)
    _layout.tsx            # hydration gate, error boundary, notification sync/routing
    onboarding.tsx         # 3-slide intro + notification permission rationale
    (tabs)/                # Kharcha | Lending | Overview
  components/ui/           # design-system primitives (Button, Card, Sheet, Fab, …)
  features/
    expenses/              # store + entry sheet + list row
    lending/               # store + entry sheet + cards + owe banner
    overview/              # 7-day bar chart + category breakdown
  lib/                     # storage, notifications, format (INR), dates, id, analytics
  constants/               # categories, limits, all user-facing strings
  theme/                   # palette.js = single source of color truth
  store/                   # settings (notification time, onboarding, banner dismissal)
```

Key invariants:

- **All colors** come from `src/theme/palette.js` (consumed by both Tailwind and TS). Never hardcode a hex in a component.
- **All copy** lives in `src/constants/strings.ts`.
- **Storage keys** (`kharche:expenses`, `kharche:lendings`, `kharche:settings`) follow PRD §6.3; entries are capped at 1,000 per type (PRD §8.1). Zustand persist wraps each array in its versioned envelope under those keys.
- **Reminder logic** (PRD §6.4): `syncDailyReminder` cancels + reschedules the single daily notification on launch, on foreground, and on every lending change. It only schedules while unsettled `taken` entries exist and permission is granted.

## Swapping in MMKV (production dev-client build)

`src/lib/storage.ts` is the only file to touch: replace the AsyncStorage calls with a `react-native-mmkv` instance. Everything else (stores, keys, screens) is unchanged. MMKV was not used in the MVP so the app runs in Expo Go.

## Analytics

`src/lib/analytics.ts` is a typed facade for the PRD events (`expense_add`, `lending_add`, `settle`, `notification_open`). It no-ops unless `EXPO_PUBLIC_POSTHOG_API_KEY` is set; wire PostHog there in v1.1. Never hardcode the key.

## Shipping

```bash
npx eas build --platform android --profile production   # APK/AAB
npx eas build --platform ios                             # TestFlight
```

Known MVP caveats (PRD §8): data is device-local and lost on uninstall (backup planned v1.1); notification permission can be denied — the app degrades gracefully and the in-app banner still shows.
