# Kharche — Store Publishing Checklist

Status legend: `[x]` done · `[ ]` pending. Ordered roughly by dependency — top items block the ones below.

## 1. Product gaps to close in code

- [x] All PRD v1.0 user stories implemented (US-01 → US-09)
- [x] TypeScript strict + ESLint clean, Metro production bundle verified
- [x] Verified running on a physical Android device (vivo I1927, Expo Go)
- [ ] **Replace placeholder branding** — `assets/images/` still holds Expo template art. Need: app icon (1024×1024), Android adaptive icon (foreground / background / monochrome layers), splash icon, notification icon. Palette: navy `#0F1629` + saffron `#FF9933`
- [x] **Add iOS bundle identifier** in `app.json` — set to `com.kharche.app`, matching Android. Permanent once published; change it now if you want a different reverse-domain
- [ ] Decide analytics: ship v1.0 silent (current state) or wire PostHog via `EXPO_PUBLIC_POSTHOG_API_KEY` (EAS secret, never committed)
- [ ] Optional (PRD suggestion): swap AsyncStorage → MMKV in `src/lib/storage.ts` once we move to dev-client builds (one-file change)
- [ ] Bump `expo-notifications` behavior check: reminder deep-link (`notification_open` → Lending tab) can only be tested in a dev build — see §3

## 2. Accounts & infrastructure

- [ ] Expo account + `npx eas init` (links project, generates `projectId` in app.json)
- [x] `eas.json` with `development`, `preview`, `production` profiles (`autoIncrement: true` for versionCode)
- [ ] Google Play Console developer account ($25 one-time)
- [ ] Apple Developer Program ($99/year) — only if shipping iOS in v1.0
- [ ] Android upload keystore: let EAS generate & store it (default) — do not hand-manage
- [ ] iOS certificates/profiles: let EAS manage via `eas build -p ios`

## 2a. Cloud backup setup (Firebase + RevenueCat)

The backup code is written and gated off; it stays dormant until these are done.
Order matters — Firebase first, because RevenueCat is keyed to the Firebase UID.

**Firebase**

- [ ] Create a project at <https://console.firebase.google.com> (Analytics optional — the app does not use it)
- [ ] Add an **Android** app with package `com.kharche.app`, download `google-services.json` → repo root
- [ ] Add an **iOS** app with bundle ID `com.kharche.app`, download `GoogleService-Info.plist` → repo root
- [ ] Both files are already referenced from `app.json` and are **gitignored** — upload them to EAS instead: `eas env:create --type file --name GOOGLE_SERVICES_JSON --value ./google-services.json`
- [ ] Authentication → Sign-in method → enable **Phone**. Add your own number under "Phone numbers for testing" with a fixed code, so you can test without burning real SMS quota
- [ ] Authentication → Sign-in method → enable **Google**. This auto-creates OAuth clients; copy the **Web client ID** into `.env` as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (this is the one that matters — it signs the idToken Firebase accepts)
- [ ] Android only: add your build's **SHA-1 and SHA-256** fingerprints in Project settings → your Android app. Get them with `eas credentials -p android`. Google sign-in and phone auth both fail silently without this, and the debug/dev-client build has a *different* fingerprint from production — add both
- [ ] Firestore Database → Create (production mode), pick the `asia-south1` (Mumbai) region for Indian users
- [ ] Deploy the rules in `firestore.rules` — either paste into the console's Rules tab, or `npx firebase deploy --only firestore:rules`
- [ ] Set a **budget alert** in Google Cloud billing. The Spark free tier (50K reads / 20K writes per day) is per-project, not per-user

**RevenueCat**

- [ ] Create a project at <https://app.revenuecat.com>
- [ ] Create the subscription product in **Play Console** (Monetize → Subscriptions) and/or **App Store Connect** first — RevenueCat imports them, it does not create them
- [ ] Add an entitlement with identifier exactly **`cloud_backup`** (this string is in `src/lib/revenuecat.ts`) and attach the product to it
- [ ] Create an **Offering** marked *current*, with the product as a package — the paywall reads `offerings.current.availablePackages[0]`
- [ ] Copy the public SDK keys into `.env` as `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`
- [ ] Android: RevenueCat needs a Play **service account credential** to verify purchases — follow their Play setup guide
- [ ] ⚠️ Android IAP cannot be tested from a local or dev-client build alone. The app must be uploaded to at least the Play **Internal Testing** track with your account added as a **license tester**. This pulls §2's Play Console work forward into QA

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

### Cloud backup QA

- [ ] **Gate stays shut**: signed out, and signed-in-but-unsubscribed, produce *zero* Firestore traffic. Watch the Firebase console's Firestore → Usage tab while using the app normally. This is the promise that the free app never phones home
- [ ] Phone OTP signs in for real (not the `123456` dev code — that path only runs in builds without Firebase configured)
- [ ] Google sign-in completes and Settings shows the account
- [ ] Subscribe with a **sandbox** purchase → Settings flips to "Backup is on"
- [ ] Add several entries quickly → exactly one write lands (4s debounce), and "Last backed up at …" updates
- [ ] The Firestore `users/{uid}` document matches what the app shows
- [ ] **Restore, without a second phone**: uninstall and reinstall (this wipes AsyncStorage, so it is a faithful new-device test), sign in with the same identity → entries come back
- [ ] **Offline-then-subscribe merge**: log entries while signed out, *then* sign in and subscribe → the offline entries survive and are merged with the cloud copy, not overwritten
- [ ] Airplane mode mid-edit → Settings shows "Backup failed", and it recovers on its own when connectivity returns
- [ ] Sign out → uploads stop (Firestore usage flat)
- [ ] iOS sandbox subscriptions renew on an accelerated clock — expected, not a bug

## 4. Store assets & listing copy

- [ ] Screenshots (Android: min 2, 16:9–9:16; iOS: 6.9" and 6.5" sets) — Kharcha entry sheet, Lending Board, Overview chart make the best three
- [ ] Play feature graphic 1024×500
- [ ] Play icon 512×512 (matches in-app icon)
- [ ] Short description (≤80 chars) + full description — lead with "10-second expense logging" and "never forget who owes you"
- [ ] App name/subtitle for App Store (≤30 chars each)
- [ ] Category: Finance; content rating questionnaire (everyone — no gambling/ads/UGC)

## 5. Legal & data forms

- [ ] **Privacy policy URL** (required by both stores). ⚠️ Rewrite needed — the old "no accounts, nothing collected" wording is no longer true. It must now say: the app is offline by default; if you sign in, we store your phone number or email; if you subscribe to backup, your expense and lending entries are stored in Google Firebase; subscriptions are processed by the app store and RevenueCat
- [ ] Play **Data safety** form: declare what backup collects (personal identifiers, financial info), that it is **optional**, encrypted in transit, and user-deletable
- [ ] Apple **privacy nutrition label**: same — identifiers + financial info, linked to the user
- [ ] Apple review notes: state that the app is fully functional without an account or purchase, and that the subscription only adds cloud backup. A paywall with no free functionality behind it invites rejection; this one is safe but say so explicitly
- [ ] Verify the paywall shows price, renewal terms, and a working **Restore Purchases** button before purchase (Apple guideline 3.1.2) — all three are implemented in `src/app/paywall.tsx`, confirm they render on-device
- [ ] iOS export compliance: uses only standard/exempt encryption → `ITSAppUsesNonExemptEncryption = NO` in app.json
- [ ] In-app data-loss warning (PRD §8.1: "uninstall deletes data") — still needed for free users; the Cloud Backup card in Settings is the natural place to say it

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
- [ ] v1.1 backlog per PRD: budget alerts, home-screen widget, dark/light toggle (backup shipped)
- [ ] Harden the backup gate server-side: a RevenueCat webhook → Cloud Function writing an `entitled` flag that `firestore.rules` checks. Today the paywall is client-side only, so a signed-in non-subscriber could write to Firestore directly
