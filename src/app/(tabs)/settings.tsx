import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { SectionLabel } from '@/components/ui/section-label';
import { STRINGS } from '@/constants/strings';
import { useAuthStore } from '@/features/auth/store';
import { CloudBackupCard } from '@/features/backup/components/cloud-backup-card';
import { colors } from '@/theme/colors';

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center gap-3 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-raised">
        <Ionicons name={icon} size={16} color={colors.inkSoft} />
      </View>
      <Text className="flex-1 text-base font-medium text-ink">{label}</Text>
      <Text className="text-sm font-semibold text-ink-soft">{value}</Text>
    </View>
  );
}

function AccountCard() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  if (!user) {
    return (
      <Card>
        <View className="items-center gap-3 py-2">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-raised">
            <Ionicons name="cloud-offline-outline" size={22} color={colors.inkMuted} />
          </View>
          <Text className="text-base font-semibold text-ink">{STRINGS.settings.offlineTitle}</Text>
          <Text className="text-center text-sm leading-5 text-ink-soft">
            {STRINGS.settings.offlineSubtitle}
          </Text>
          <Button label={STRINGS.settings.signIn} variant="secondary" onPress={signOut} />
        </View>
      </Card>
    );
  }

  const contact = user.provider === 'google' ? (user.email ?? '') : (user.phone ?? '');
  return (
    <Card>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-ink">
            <Text className="text-lg font-bold text-inverse">
              {user.name.trim().charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-base font-semibold text-ink" numberOfLines={1}>
              {user.name}
            </Text>
            <Text className="text-xs text-ink-muted" numberOfLines={1}>
              {contact ? `${contact} · ` : ''}
              {STRINGS.settings.signedInVia(user.provider === 'google' ? 'Google' : 'mobile')}
            </Text>
          </View>
        </View>
        <Button label={STRINGS.settings.signOut} variant="secondary" onPress={signOut} />
      </View>
    </Card>
  );
}

export default function SettingsScreen() {
  return (
    <Screen>
      <AppHeader />
      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-28"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(350)}>
          <View className="gap-4">
            <SectionLabel>{STRINGS.settings.account}</SectionLabel>
            <AccountCard />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(350).delay(80)}>
          <View className="gap-4">
            <SectionLabel className="pt-2">{STRINGS.settings.cloudBackup}</SectionLabel>
            <CloudBackupCard />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(350).delay(160)}>
          <View className="gap-4">
            <SectionLabel className="pt-2">{STRINGS.settings.preferences}</SectionLabel>
            <Card>
              <InfoRow
                icon="notifications-outline"
                label={STRINGS.settings.dailyReminder}
                value={STRINGS.settings.reminderValue}
              />
            </Card>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(350).delay(240)}>
          <View className="gap-4">
            <SectionLabel className="pt-2">{STRINGS.settings.about}</SectionLabel>
            <Card>
              <View className="gap-1">
                <InfoRow
                  icon="information-circle-outline"
                  label={STRINGS.settings.version}
                  value={STRINGS.settings.versionValue}
                />
                <Text className="pl-12 text-xs text-ink-muted">{STRINGS.settings.tagline}</Text>
              </View>
            </Card>
          </View>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}
