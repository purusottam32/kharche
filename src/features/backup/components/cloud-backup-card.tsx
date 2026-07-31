import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Linking, Platform, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { STRINGS } from '@/constants/strings';
import { useAuthStore } from '@/features/auth/store';
import { useBackupStore } from '@/features/backup/store';
import { useSubscriptionStore } from '@/features/subscription/store';
import { useFirebaseUid } from '@/hooks/use-firebase-uid';
import { formatTime } from '@/lib/dates';
import { colors } from '@/theme/colors';

const MANAGE_SUBSCRIPTION_URL = Platform.select({
  ios: 'itms-apps://apps.apple.com/account/subscriptions',
  default: 'https://play.google.com/store/account/subscriptions',
});

function BackupPrompt({
  icon,
  title,
  subtitle,
  action,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <Card>
      <View className="items-center gap-3 py-2">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-raised">
          <Ionicons name={icon} size={22} color={colors.inkMuted} />
        </View>
        <Text className="text-base font-semibold text-ink">{title}</Text>
        <Text className="text-center text-sm leading-5 text-ink-soft">{subtitle}</Text>
        <Button label={action} variant="secondary" onPress={onPress} />
      </View>
    </Card>
  );
}

/**
 * Cloud backup status, and the only entry point to the paywall.
 *
 * Reads the Firebase UID rather than the local auth user: someone can be signed
 * in locally from an older build whose session was never verified by a server,
 * and that identity cannot own a backup. Those users are asked to sign in again,
 * which is the one-time migration to a real account.
 */
export function CloudBackupCard() {
  const router = useRouter();
  const uid = useFirebaseUid();
  const isSubscribed = useSubscriptionStore((s) => s.isSubscribed);
  const status = useBackupStore((s) => s.status);
  const lastBackedUpAt = useBackupStore((s) => s.lastBackedUpAt);
  const signOut = useAuthStore((s) => s.signOut);

  if (!uid) {
    return (
      <BackupPrompt
        icon="cloud-offline-outline"
        title={STRINGS.settings.backupSignedOutTitle}
        subtitle={STRINGS.settings.backupSignedOutSubtitle}
        action={STRINGS.settings.signIn}
        // Clearing the auth choice routes back to the sign-in screen.
        onPress={signOut}
      />
    );
  }

  if (!isSubscribed) {
    return (
      <BackupPrompt
        icon="cloud-upload-outline"
        title={STRINGS.settings.backupOfferTitle}
        subtitle={STRINGS.settings.backupOfferSubtitle}
        action={STRINGS.settings.backupUpgrade}
        onPress={() => router.push('/paywall')}
      />
    );
  }

  const failed = status === 'error';
  const detail = failed
    ? STRINGS.settings.backupFailed
    : status === 'syncing'
      ? STRINGS.settings.backupSyncing
      : lastBackedUpAt
        ? STRINGS.settings.backupLastSynced(formatTime(lastBackedUpAt))
        : STRINGS.settings.backupNeverSynced;

  return (
    <Card>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-raised">
            <Ionicons
              name={failed ? 'alert-circle-outline' : 'cloud-done-outline'}
              size={22}
              color={failed ? colors.negative : colors.positive}
            />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-base font-semibold text-ink">
              {STRINGS.settings.backupOnTitle}
            </Text>
            <Text className={`text-xs ${failed ? 'text-negative' : 'text-ink-muted'}`}>
              {detail}
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(MANAGE_SUBSCRIPTION_URL)}
          className="min-h-[44px] flex-row items-center justify-center gap-1"
        >
          <Text className="text-sm font-semibold text-ink-soft">
            {STRINGS.settings.manageSubscription}
          </Text>
          <Ionicons name="open-outline" size={14} color={colors.inkSoft} />
        </Pressable>
      </View>
    </Card>
  );
}
