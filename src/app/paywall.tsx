import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { STRINGS } from '@/constants/strings';
import { useSubscriptionStore } from '@/features/subscription/store';
import { playSound } from '@/lib/sound';
import { colors } from '@/theme/colors';

function Benefit({ text }: { text: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <Ionicons name="checkmark-circle" size={18} color={colors.positive} style={{ marginTop: 1 }} />
      <Text className="flex-1 text-sm leading-5 text-ink-soft">{text}</Text>
    </View>
  );
}

/**
 * Subscription paywall for cloud backup — the app's only paid surface.
 *
 * "Restore purchases" is not optional garnish: Apple's review guideline 3.1.2
 * requires a working restore control in any app selling a subscription, and it is
 * also what a user reaching for it on a new phone will look for first.
 */
export default function PaywallScreen() {
  const router = useRouter();
  const busy = useSubscriptionStore((s) => s.busy);
  const packages = useSubscriptionStore((s) => s.packages);
  const loadOfferings = useSubscriptionStore((s) => s.loadOfferings);
  const purchase = useSubscriptionStore((s) => s.purchase);
  const restore = useSubscriptionStore((s) => s.restore);

  useEffect(() => {
    void loadOfferings();
  }, [loadOfferings]);

  const offer = packages[0];

  const handleSubscribe = async () => {
    if (!offer) {
      Alert.alert(STRINGS.paywall.title, STRINGS.paywall.unavailable);
      return;
    }
    const result = await purchase(offer);
    if (result.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playSound('chime');
      router.back();
      return;
    }
    if (!result.cancelled) Alert.alert(STRINGS.paywall.title, STRINGS.paywall.purchaseFailed);
  };

  const handleRestore = async () => {
    const result = await restore();
    if (result.ok) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(STRINGS.paywall.title, STRINGS.paywall.restored);
      router.back();
      return;
    }
    if (!result.cancelled) Alert.alert(STRINGS.paywall.title, STRINGS.paywall.restoreNone);
  };

  const priceLabel = offer
    ? `${STRINGS.paywall.subscribe} · ${offer.product.priceString}`
    : STRINGS.paywall.subscribe;

  return (
    <Screen>
      <ScrollView
        contentContainerClassName="flex-grow justify-center gap-6 px-6 py-10"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <View className="items-center gap-3">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-ink">
              <Ionicons name="cloud-done-outline" size={28} color={colors.inverse} />
            </View>
            <Text className="text-center text-2xl font-bold tracking-tight text-ink">
              {STRINGS.paywall.title}
            </Text>
            <Text className="text-center text-sm leading-5 text-ink-soft">
              {STRINGS.paywall.subtitle}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(80)}>
          <Card>
            <View className="gap-3">
              {STRINGS.paywall.benefits.map((benefit) => (
                <Benefit key={benefit} text={benefit} />
              ))}
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(160)}>
          <View className="gap-3">
            <Button label={priceLabel} onPress={() => void handleSubscribe()} disabled={busy} />
            <Button
              label={STRINGS.paywall.restore}
              variant="secondary"
              onPress={() => void handleRestore()}
              disabled={busy}
            />
            <Button
              label={STRINGS.paywall.notNow}
              variant="ghost"
              onPress={() => router.back()}
              disabled={busy}
            />
            <Text className="text-center text-xs leading-4 text-ink-muted">
              {STRINGS.paywall.terms}
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}
