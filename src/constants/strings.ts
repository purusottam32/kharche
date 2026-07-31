/** All user-facing copy in one place — no hardcoded strings in components. */
export const STRINGS = {
  tabs: {
    kharcha: 'Kharcha',
    lending: 'Lending',
    overview: 'Overview',
    settings: 'Settings',
  },
  auth: {
    welcomeTitle: 'Welcome to Kharche',
    welcomeSubtitle: 'Sign in to keep your account ready for backup and sync — or skip and stay fully offline.',
    continueGoogle: 'Continue with Google',
    googleNotConfigured:
      'Google sign-in needs OAuth client IDs. Copy .env.example to .env and add your EXPO_PUBLIC_GOOGLE_*_CLIENT_ID values, then restart the app.',
    googleFailed: 'Google sign-in didn’t complete. Please try again.',
    orDivider: 'or use your mobile number',
    phoneLabel: 'Mobile number',
    phonePlaceholder: '10-digit mobile number',
    sendOtp: 'Send OTP',
    otpLabel: 'One-time password',
    otpPlaceholder: '6-digit code',
    otpSentTo: (phone: string) => `OTP sent to ${phone}`,
    verify: 'Verify & continue',
    changeNumber: 'Change number',
    skip: 'Skip for now',
    invalidPhone: 'Enter a valid 10-digit Indian mobile number.',
    invalidOtp: 'That code doesn’t match. Please re-check.',
    otpSendFailed: 'Couldn’t send the OTP. Check the number and your connection, then try again.',
    phoneUserName: 'Kharche user',
  },
  settings: {
    account: 'Account',
    signedInVia: (provider: string) => `Signed in with ${provider}`,
    offlineTitle: 'You’re using Kharche offline',
    offlineSubtitle: 'Sign in to attach an account — your entries stay on this device either way.',
    signIn: 'Sign in',
    signOut: 'Sign out',
    cloudBackup: 'Cloud Backup',
    backupSignedOutTitle: 'Change phones without losing anything',
    backupSignedOutSubtitle:
      'Sign in first — then you can turn on backup and get your entries back on any new phone.',
    backupOfferTitle: 'Keep your kharcha safe',
    backupOfferSubtitle:
      'Automatic backup of your expenses and lending history, restored the moment you sign in on a new phone.',
    backupUpgrade: 'See plans',
    backupOnTitle: 'Backup is on',
    backupLastSynced: (time: string) => `Last backed up at ${time}`,
    backupNeverSynced: 'Waiting for the first backup…',
    backupSyncing: 'Backing up…',
    backupFailed: 'Backup failed — Kharche will retry on its own.',
    manageSubscription: 'Manage subscription',
    preferences: 'Preferences',
    dailyReminder: 'Daily reminder',
    reminderValue: '8:00 PM',
    about: 'About',
    version: 'Version',
    versionValue: '1.0.0',
    tagline: 'Made for students. Data lives on your phone.',
  },
  greetings: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },
  kharcha: {
    todayTotal: "Today's Kharcha",
    recentEntries: 'Recent Entries',
    addExpense: 'New Expense',
    amountPlaceholder: '0',
    notePlaceholder: 'Maggi at canteen? Rickshaw?',
    noteLabel: 'Note',
    categoryLabel: 'Category',
    save: 'Save',
    emptyTitle: 'No kharcha yet',
    emptySubtitle: 'Let’s keep track of today’s spending — tap + to add your first one.',
    /** Supportive, never shaming — tone shifts with the day's total. */
    spendQuip: (total: number) => {
      if (total <= 0) return 'Nothing spent yet — wallet’s having a nap.';
      if (total < 200) return 'You’re keeping it light today, yaar.';
      if (total < 500) return 'Steady hands. Wallet intact.';
      return 'Big day for the wallet. Breathe.';
    },
  },
  validation: {
    invalidAmount: 'Enter an amount greater than 0.',
    amountTooLarge: 'Amount can be at most ₹9,99,999.',
    invalidName: 'Enter your friend’s name.',
  },
  lending: {
    netBalance: 'Net Balance',
    add: 'Add',
    addEntry: 'New Entry',
    given: 'I gave',
    taken: 'I took',
    givenSection: 'They Owe You',
    takenSection: 'You Owe Them',
    settledSection: 'Settled',
    youOwe: 'You Owe',
    toReceive: 'To Receive',
    nameLabel: 'Friend’s name',
    namePlaceholder: 'e.g. Rahul',
    amountLabel: 'Amount (₹)',
    noteLabel: 'Note',
    notePlaceholder: 'What was it for? (optional)',
    settle: 'Settle',
    settledOn: 'Settled',
    emptyTitle: 'All square!',
    emptySubtitle: 'No borrowed money, no forgotten dues. Hopefully it stays that way.',
    bannerDismiss: 'Dismiss for today',
    bannerTitle: (total: string, count: number) =>
      `You still owe ${total} to ${count} friend${count === 1 ? '' : 's'}.`,
  },
  overview: {
    weeklySpend: 'Total Spend (This Week)',
    allTime: (total: string, count: number) => `${total} all-time · ${count} entries`,
    topCategories: 'Top Categories',
    lendingSummary: 'Lending',
    emptyTitle: 'Nothing to show yet',
    emptySubtitle: 'Log a few expenses and your spending story appears here.',
  },
  onboarding: {
    skip: 'Skip',
    next: 'Next',
    enableReminders: 'Enable reminders & start',
    maybeLater: 'Maybe later',
    slides: [
      {
        icon: 'flash-outline',
        title: 'Log kharcha in seconds',
        body: 'Chai, auto, Maggi, xerox — capture any spend in under 10 seconds with one-tap categories.',
      },
      {
        icon: 'people-outline',
        title: 'Never forget who owes what',
        body: 'Track money you give to friends and money you borrow. Settle up with a single tap.',
      },
      {
        icon: 'notifications-outline',
        title: 'Daily nudge at 8 PM',
        body: 'If you owe someone, Kharche reminds you every evening — so you never ghost a friend who helped you out.',
      },
    ],
  },
  paywall: {
    title: 'Kharche Backup',
    subtitle:
      'Your entries live on this phone. Backup keeps a copy safe so a lost, broken or brand-new phone doesn’t mean starting over.',
    benefits: [
      'Every expense and lending entry backed up automatically',
      'Sign in on a new phone and everything comes back',
      'Kharche stays fully offline — backup just runs quietly in the background',
    ],
    subscribe: 'Subscribe',
    restore: 'Restore purchases',
    notNow: 'Not now',
    /** Store review requires renewal terms be visible before purchase. */
    terms:
      'Payment is charged to your store account. The subscription renews automatically unless cancelled at least 24 hours before the period ends. Manage or cancel any time in your store account settings.',
    unavailable:
      'Plans aren’t available right now. Check your connection and try again in a moment.',
    purchaseFailed: 'That didn’t go through. You have not been charged.',
    restoreNone: 'No previous purchase found for this store account.',
    restored: 'Backup restored — your data will sync shortly.',
  },
  notifications: {
    reminderTitle: 'Kharche reminder',
    reminderBody: (total: string, count: number) =>
      `Reminder: You still owe ${total} to ${count} friend${count === 1 ? '' : 's'}. Settle up!`,
  },
  common: {
    cancel: 'Cancel',
    error: 'Something went wrong',
    errorBody: 'Your data is safe. Please restart the app — if this keeps happening, reinstalling will reset the view, not your entries.',
    retry: 'Try again',
  },
} as const;
