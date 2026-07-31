import '../global.css';

import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary } from '@/components/error-boundary';
import { useAuthStore } from '@/features/auth/store';
import { useBackupSync } from '@/features/backup/sync';
import { useSubscriptionIdentity } from '@/features/subscription/identity';
import { useSubscriptionStore } from '@/features/subscription/store';
import { useAppHydrated } from '@/hooks/use-app-hydrated';
import { useNotificationRouting } from '@/hooks/use-notification-routing';
import { useNotificationSync } from '@/hooks/use-notification-sync';
import { useSettingsStore } from '@/store/settings';
import { colors } from '@/theme/colors';

SplashScreen.preventAutoHideAsync();

/** Light, paper-toned navigation theme derived from the design tokens. */
const kharcheTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.ink,
    background: colors.bg,
    card: colors.surface,
    text: colors.ink,
    border: colors.border,
    notification: colors.accent,
  },
};

export default function RootLayout() {
  const hydrated = useAppHydrated();
  const onboardingDone = useSettingsStore((s) => s.onboardingDone);
  const authChoiceMade = useAuthStore((s) => s.authChoiceMade);
  const initSubscription = useSubscriptionStore((s) => s.init);

  useNotificationSync(hydrated);
  useNotificationRouting();
  useSubscriptionIdentity();
  useBackupSync(hydrated);

  useEffect(() => {
    void initSubscription();
  }, [initSubscription]);

  useEffect(() => {
    // Hold the splash screen until persisted data is back in memory,
    // so the first frame the user sees is already their data.
    if (hydrated) void SplashScreen.hideAsync();
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider value={kharcheTheme}>
        <ErrorBoundary>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Protected guard={onboardingDone && authChoiceMade}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
            </Stack.Protected>
            <Stack.Protected guard={onboardingDone && !authChoiceMade}>
              <Stack.Screen name="sign-in" />
            </Stack.Protected>
            <Stack.Protected guard={!onboardingDone}>
              <Stack.Screen name="onboarding" />
            </Stack.Protected>
          </Stack>
        </ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
