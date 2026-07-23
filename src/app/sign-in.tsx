import Ionicons from '@expo/vector-icons/Ionicons';
import * as Google from 'expo-auth-session/providers/google';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { LabeledInput } from '@/components/ui/labeled-input';
import { Screen } from '@/components/ui/screen';
import { STRINGS } from '@/constants/strings';
import { useAuthStore } from '@/features/auth/store';
import {
  fetchGoogleProfile,
  googleClientIds,
  isGoogleConfigured,
  normalizePhone,
  requestOtp,
  verifyOtp,
} from '@/lib/auth';
import { playSound } from '@/lib/sound';
import { colors } from '@/theme/colors';

// Completes the OAuth redirect when the browser bounces back to the app.
WebBrowser.maybeCompleteAuthSession();

type Step = { kind: 'method' } | { kind: 'otp'; phone: string };

/**
 * Own component so Google.useAuthRequest only runs when client IDs exist —
 * the hook throws without them, which would crash the whole screen.
 */
function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const signIn = useAuthStore((s) => s.signIn);
  const [request, response, promptAsync] = Google.useAuthRequest(googleClientIds());

  useEffect(() => {
    if (response?.type !== 'success') return;
    const accessToken = response.authentication?.accessToken;
    if (!accessToken) return;
    void (async () => {
      const profile = await fetchGoogleProfile(accessToken);
      if (!profile) {
        onError(STRINGS.auth.googleFailed);
        return;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playSound('chime');
      signIn({
        id: `google:${profile.id}`,
        name: profile.name,
        email: profile.email,
        provider: 'google',
      });
    })();
  }, [response, signIn, onError]);

  return (
    <Button
      label={STRINGS.auth.continueGoogle}
      variant="secondary"
      icon="logo-google"
      onPress={() => void promptAsync()}
      disabled={!request}
    />
  );
}

/** Shown when no OAuth client IDs are configured — explains instead of failing. */
function GoogleSetupButton() {
  return (
    <Button
      label={STRINGS.auth.continueGoogle}
      variant="secondary"
      icon="logo-google"
      onPress={() => Alert.alert(STRINGS.auth.continueGoogle, STRINGS.auth.googleNotConfigured)}
    />
  );
}

/**
 * Post-onboarding sign-in: Google OAuth, Indian mobile + OTP, or skip.
 * Signing in never gates the data — Kharche stays local-first (see auth store).
 */
export default function SignInScreen() {
  const signIn = useAuthStore((s) => s.signIn);
  const skipSignIn = useAuthStore((s) => s.skipSignIn);

  const [step, setStep] = useState<Step>({ kind: 'method' });
  const [phoneRaw, setPhoneRaw] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSendOtp = async () => {
    const phone = normalizePhone(phoneRaw);
    if (!phone) {
      setError(STRINGS.auth.invalidPhone);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setBusy(true);
    const sent = await requestOtp(phone);
    setBusy(false);
    if (sent.ok) {
      setError(null);
      setOtp('');
      setStep({ kind: 'otp', phone });
    }
  };

  const handleVerify = async () => {
    if (step.kind !== 'otp') return;
    setBusy(true);
    const result = await verifyOtp(step.phone, otp);
    setBusy(false);
    if (!result.ok) {
      setError(STRINGS.auth.invalidOtp);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playSound('chime');
    signIn({
      id: result.userId,
      name: STRINGS.auth.phoneUserName,
      phone: step.phone,
      provider: 'phone',
    });
  };

  return (
    <Screen>
      <ScrollView
        contentContainerClassName="flex-grow justify-center gap-8 px-8 py-10"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View className="items-center gap-3">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-ink">
              <Text className="text-2xl font-bold text-inverse">K</Text>
            </View>
            <Text className="text-center text-2xl font-bold tracking-tight text-ink">
              {STRINGS.auth.welcomeTitle}
            </Text>
            <Text className="text-center text-sm leading-5 text-ink-soft">
              {STRINGS.auth.welcomeSubtitle}
            </Text>
          </View>
        </Animated.View>

        {step.kind === 'method' ? (
          <Animated.View entering={FadeInDown.duration(400).delay(80)}>
            <View className="gap-5">
              {isGoogleConfigured() ? <GoogleButton onError={setError} /> : <GoogleSetupButton />}

              <View className="flex-row items-center gap-3">
                <View className="h-px flex-1 bg-line" />
                <Text className="text-xs text-ink-muted">{STRINGS.auth.orDivider}</Text>
                <View className="h-px flex-1 bg-line" />
              </View>

              <LabeledInput
                label={STRINGS.auth.phoneLabel}
                value={phoneRaw}
                onChangeText={(text) => {
                  setPhoneRaw(text);
                  if (error) setError(null);
                }}
                placeholder={STRINGS.auth.phonePlaceholder}
                keyboardType="phone-pad"
                maxLength={13}
                autoComplete="tel"
              />
              {error ? <Text className="text-sm text-negative">{error}</Text> : null}
              <Button
                label={STRINGS.auth.sendOtp}
                onPress={() => void handleSendOtp()}
                disabled={busy || phoneRaw.trim().length === 0}
              />
            </View>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.duration(300)}>
            <View className="gap-5">
              <Text className="text-center text-sm text-ink-soft">
                {STRINGS.auth.otpSentTo(step.phone)}
              </Text>
              <LabeledInput
                label={STRINGS.auth.otpLabel}
                value={otp}
                onChangeText={(text) => {
                  setOtp(text);
                  if (error) setError(null);
                }}
                placeholder={STRINGS.auth.otpPlaceholder}
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
              />
              {error ? <Text className="text-sm text-negative">{error}</Text> : null}
              <Button
                label={STRINGS.auth.verify}
                onPress={() => void handleVerify()}
                disabled={busy || otp.trim().length < 6}
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setStep({ kind: 'method' });
                  setError(null);
                }}
                className="min-h-[44px] flex-row items-center justify-center gap-1"
              >
                <Ionicons name="arrow-back" size={14} color={colors.inkSoft} />
                <Text className="text-sm font-semibold text-ink-soft">
                  {STRINGS.auth.changeNumber}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {step.kind === 'method' ? (
          <Button label={STRINGS.auth.skip} variant="ghost" onPress={skipSignIn} />
        ) : null}
      </ScrollView>
    </Screen>
  );
}
