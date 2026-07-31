# Kharche 🪙

Student expense & lending tracker — a dark-first, offline-first mobile app for logging daily micro-spends, tracking peer lending, and getting a daily 8 PM nudge about unsettled dues. Built from `Kharche_PRD_v1.0`.

Everything works offline and free, forever. Cloud backup is the one paid extra: subscribers get their entries mirrored to Firestore so a new phone restores them on sign-in.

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
| Auth | Firebase Auth (phone OTP + Google) — optional, never gates local use |
| Cloud backup | Firestore, behind a RevenueCat subscription (`src/features/backup/`) |

React Compiler is enabled (`app.json → experiments.reactCompiler`), so components are auto-memoized — do not add manual `memo`/`useMemo` unless profiling says otherwise.

## Run it

```bash
npm install
npm start          # dev client (see below — Expo Go no longer works)
npm run android    # launch on Android
npm run lint       # ESLint
npx tsc --noEmit   # type check
```

**Expo Go cannot run this app.** Firebase and RevenueCat are native modules, so a
development build is required:

```bash
npx eas build --platform android --profile development
```

Install that build once, then `npm start` connects to it as usual. See
`PUBLISHING.md` for the full Firebase / RevenueCat setup.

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
    backup/                # cloud sync engine, merge rules, Settings card
    subscription/          # RevenueCat entitlement store + identity linking
  lib/                     # storage, notifications, format (INR), dates, id, analytics,
                           # firebase, auth, revenuecat, debounce
  constants/               # categories, limits, all user-facing strings
  theme/                   # palette.js = single source of color truth
  store/                   # settings (notification time, onboarding, banner dismissal)
```

Key invariants:

- **All colors** come from `src/theme/palette.js` (consumed by both Tailwind and TS). Never hardcode a hex in a component.
- **All copy** lives in `src/constants/strings.ts`.
- **Storage keys** (`kharche:expenses`, `kharche:lendings`, `kharche:settings`) follow PRD §6.3; entries are capped at 1,000 per type (PRD §8.1). Zustand persist wraps each array in its versioned envelope under those keys.
- **Reminder logic** (PRD §6.4): `syncDailyReminder` cancels + reschedules the single daily notification on launch, on foreground, and on every lending change. It only schedules while unsettled `taken` entries exist and permission is granted.
- **The backup gate**: `src/features/backup/sync.ts` makes network calls only when the user has a real Firebase session *and* an active subscription. Everyone else — signed out, signed in but unpaid, or on a build with no Firebase config — runs exactly the offline app, no requests at all. Keep that single `enabled` condition as the only place this is decided.

## Cloud backup

One Firestore document per user (`users/{uid}`) holds all three stores; the 1,000-entry cap keeps it far under Firestore's 1 MiB limit and makes a full backup one billable write. Direction of travel is cloud→device once per account per install (a union merge by entry id — see `src/features/backup/merge.ts`, which exists so a user who logged months of entries offline before subscribing does not lose them), then device→cloud on a 4-second debounce.

Conflicts are last-write-wins across devices; there is no CRDT. Entitlement is checked client-side only — `firestore.rules` verifies identity, not subscription.

## Swapping in MMKV

`src/lib/storage.ts` is the only file to touch: replace the AsyncStorage calls with a `react-native-mmkv` instance. Everything else (stores, keys, screens) is unchanged. The original reason to defer this — keeping the app runnable in Expo Go — no longer applies now that a dev build is required anyway.

## Analytics

`src/lib/analytics.ts` is a typed facade for the PRD events (`expense_add`, `lending_add`, `settle`, `notification_open`). It no-ops unless `EXPO_PUBLIC_POSTHOG_API_KEY` is set; wire PostHog there in v1.1. Never hardcode the key.

## Shipping

```bash
npx eas build --platform android --profile production   # APK/AAB
npx eas build --platform ios                             # TestFlight
```

Known caveats (PRD §8): without a backup subscription, data is device-local and lost on uninstall; notification permission can be denied — the app degrades gracefully and the in-app banner still shows.

**Before submitting to either store**, update the privacy policy and data-safety
forms. Kharche now collects an identity (phone or email) and stores expense and
lending records with Google/Firebase and RevenueCat for subscribers — the earlier
"no data collected" declaration is no longer accurate, even though backup is
opt-in and paid.
