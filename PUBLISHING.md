# Kharche — Store Publishing Checklist

Status legend: `[x]` done · `[ ]` pending. Ordered roughly by dependency — top items block the ones below.

## 1. Product gaps to close in code

- [x] All PRD v1.0 user stories implemented (US-01 → US-09)
- [x] TypeScript strict + ESLint clean, Metro production bundle verified
- [x] Verified running on a physical Android device (vivo I1927, Expo Go)
- [ ] **Replace placeholder branding** — `assets/images/` still holds Expo template art. Need: app icon (1024×1024), Android adaptive icon (foreground / background / monochrome layers), splash icon, notification icon. Palette: navy `#0F1629` + saffron `#FF9933`
- [ ] **Add iOS bundle identifier** in `app.json` (`ios.bundleIdentifier`, e.g. `com.kharche.app`) — Android `package` is set; both are permanent once published, so finalize the reverse-domain now
- [ ] Decide analytics: ship v1.0 silent (current state) or wire PostHog via `EXPO_PUBLIC_POSTHOG_API_KEY` (EAS secret, never committed)
- [ ] Optional (PRD suggestion): swap AsyncStorage → MMKV in `src/lib/storage.ts` once we move to dev-client builds (one-file change)
- [ ] Bump `expo-notifications` behavior check: reminder deep-link (`notification_open` → Lending tab) can only be tested in a dev build — see §3

## 2. Accounts & infrastructure

- [ ] Expo account + `npx eas init` (links project, generates `projectId` in app.json)
- [ ] `eas.json` with `development`, `preview`, `production` profiles (`autoIncrement: true` for versionCode)
- [ ] Google Play Console developer account ($25 one-time)
- [ ] Apple Developer Program ($99/year) — only if shipping iOS in v1.0
- [ ] Android upload keystore: let EAS generate & store it (default) — do not hand-manage
- [ ] iOS certificates/profiles: let EAS manage via `eas build -p ios`

## 3. Device QA that Expo Go could not cover

Build a dev client first: `eas build --profile development --platform android`

- [ ] **8 PM daily reminder fires** with correct dynamic text (set `notificationTime` temporarily to a near time to test)
- [ ] Reminder is cancelled after settling all "taken" dues
- [ ] Tapping the notification opens the Lending tab (warm + cold start)
- [ ] Android 13+ permission prompt appears only after the onboarding rationale slide
- [ ] Deny-permission path: app degrades gracefully, in-app banner still works
- [ ] Kill/relaunch: expenses, lendings, settings survive (persistence)
- [ ] Uninstall/reinstall: fresh onboarding, no crash on empty stores
- [ ] Stress: ~1,000 expenses + 1,000 lendings — list scroll stays smooth, cap enforced
- [ ] Offline the whole session (airplane mode) — zero network dependence
- [ ] Low-end device pass (2 GB RAM target from PRD §8.1) — entry flow < 10s, no jank
- [ ] Keyboard: sheet inputs never hidden; back button closes sheets correctly
- [ ] Rapid double-tap on Save creates exactly one entry
- [ ] Date rollover: entry logged before midnight disappears from "Today" after midnight
- [ ] iOS pass on a real iPhone via TestFlight (safe areas, sheet animation, haptics)

## 4. Store assets & listing copy

- [ ] Screenshots (Android: min 2, 16:9–9:16; iOS: 6.9" and 6.5" sets) — Kharcha entry sheet, Lending Board, Overview chart make the best three
- [ ] Play feature graphic 1024×500
- [ ] Play icon 512×512 (matches in-app icon)
- [ ] Short description (≤80 chars) + full description — lead with "10-second expense logging" and "never forget who owes you"
- [ ] App name/subtitle for App Store (≤30 chars each)
- [ ] Category: Finance; content rating questionnaire (everyone — no gambling/ads/UGC)

## 5. Legal & data forms

- [ ] **Privacy policy URL** (required by both stores even for offline apps). Honest one-pager: all data stays on-device, no accounts, no collection, no third-party sharing
- [ ] Play **Data safety** form: "No data collected" (true while analytics is off — revisit if PostHog ships)
- [ ] Apple **privacy nutrition label**: "Data Not Collected"
- [ ] iOS export compliance: uses only standard/exempt encryption → `ITSAppUsesNonExemptEncryption = NO` in app.json
- [ ] In-app data-loss warning (PRD §8.1: "uninstall deletes data") — add a line in onboarding or settings before launch

## 6. Release process

- [ ] `eas build -p android --profile production` → AAB
- [ ] Play **internal testing** track upload; verify install from Play delivers OTA-signed build correctly
- [ ] ⚠️ If the Play account is a **new personal account**: Google requires a closed test with **12+ testers for 14 days** before production access — recruit hostel/classmate testers early, this is the longest pole
- [ ] Promote: internal → closed → production (staged rollout 20% → 100%)
- [ ] iOS: `eas build -p ios` → `eas submit` → TestFlight beta → App Review (add review notes: offline app, no login needed)
- [ ] Tag the release in git; archive the exact commit that shipped

## 7. Post-launch (PRD KPIs, §3.2)

- [ ] Wire PostHog (if not done) to measure D7/D30 retention, entries/user/day, reminder open rate
- [ ] Watch Play vitals: ANR/crash rate, 1-star reviews (< 5% target)
- [ ] v1.1 backlog per PRD: backup/export, budget alerts, home-screen widget, dark/light toggle
