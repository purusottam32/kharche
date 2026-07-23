import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { SectionList, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { AnimatedAmount } from '@/components/ui/amount-text';
import { EmptyState } from '@/components/ui/empty-state';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { SectionLabel } from '@/components/ui/section-label';
import { STRINGS } from '@/constants/strings';
import { LendingCard } from '@/features/lending/components/lending-card';
import { LendingEntrySheet } from '@/features/lending/components/lending-entry-sheet';
import { OweBanner } from '@/features/lending/components/owe-banner';
import {
  settledEntries,
  sumAmounts,
  unsettledOfType,
  useLendingStore,
} from '@/features/lending/store';
import { useSheet } from '@/hooks/use-sheet';
import { colors } from '@/theme/colors';
import type { LendingEntry } from '@/types/models';

interface LendingSection {
  key: string;
  title: string;
  data: LendingEntry[];
  /** Accent for the header icon: money-in green or money-out red. */
  accent?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  /** Set on the Settled section — renders the collapse toggle (US-06). */
  collapsedCount?: number;
}

function NetBalance({ receivable, owed }: { receivable: number; owed: number }) {
  const net = receivable - owed;
  const color = net >= 0 ? colors.positive : colors.negative;
  return (
    <View className="gap-1">
      <SectionLabel>{STRINGS.lending.netBalance}</SectionLabel>
      <View className="flex-row items-center gap-2">
        <Text className="text-3xl font-bold" style={{ color }}>
          {net >= 0 ? '+' : '−'}
        </Text>
        <AnimatedAmount
          value={Math.abs(net)}
          className="text-4xl font-bold tracking-tighter text-ink"
        />
      </View>
    </View>
  );
}

export default function LendingScreen() {
  const lendings = useLendingStore((s) => s.lendings);
  const sheet = useSheet();
  const [settledExpanded, setSettledExpanded] = useState(false);

  const owed = unsettledOfType(lendings, 'taken');
  const receivable = unsettledOfType(lendings, 'given');
  const settled = settledEntries(lendings);

  const sections: LendingSection[] = [];
  if (receivable.length > 0) {
    sections.push({
      key: 'receivable',
      title: STRINGS.lending.givenSection,
      data: receivable,
      accent: colors.positive,
      icon: 'arrow-down-outline',
    });
  }
  if (owed.length > 0) {
    sections.push({
      key: 'owed',
      title: STRINGS.lending.takenSection,
      data: owed,
      accent: colors.negative,
      icon: 'arrow-up-outline',
    });
  }
  if (settled.length > 0) {
    sections.push({
      key: 'settled',
      title: STRINGS.lending.settledSection,
      data: settledExpanded ? settled : [],
      collapsedCount: settled.length,
    });
  }

  return (
    <Screen>
      <AppHeader />
      <Animated.View entering={FadeInDown.duration(350)}>
        <View className="gap-4 px-5 pb-2">
          <View className="flex-row items-end justify-between">
            <NetBalance receivable={sumAmounts(receivable)} owed={sumAmounts(owed)} />
            <PressableScale
            haptic
            accessibilityLabel={STRINGS.lending.addEntry}
            onPress={sheet.open}
            className="flex-row items-center gap-1 rounded-chip border border-line bg-surface px-4 py-2.5"
          >
              <Ionicons name="add" size={16} color={colors.ink} />
              <Text className="text-sm font-semibold text-ink">{STRINGS.lending.add}</Text>
            </PressableScale>
          </View>
          <OweBanner />
        </View>
      </Animated.View>

      {lendings.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title={STRINGS.lending.emptyTitle}
          subtitle={STRINGS.lending.emptySubtitle}
        />
      ) : (
        <SectionList<LendingEntry, LendingSection>
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <LendingCard entry={item} />}
          renderSectionHeader={({ section }) =>
            section.collapsedCount !== undefined ? (
              <PressableScale
                accessibilityLabel={section.title}
                accessibilityState={{ expanded: settledExpanded }}
                onPress={() => setSettledExpanded((expanded) => !expanded)}
                className="flex-row items-center gap-2 bg-bg pb-3 pt-5"
              >
                <SectionLabel>{`${section.title} (${section.collapsedCount})`}</SectionLabel>
                <Ionicons
                  name={settledExpanded ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={colors.inkMuted}
                />
              </PressableScale>
            ) : (
              <View className="flex-row items-center gap-2 bg-bg pb-3 pt-5">
                {section.icon && section.accent ? (
                  <View
                    className="h-7 w-7 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${section.accent}14` }}
                  >
                    <Ionicons name={section.icon} size={14} color={section.accent} />
                  </View>
                ) : null}
                <Text className="text-base font-semibold tracking-tight text-ink">
                  {section.title}
                </Text>
              </View>
            )
          }
          ItemSeparatorComponent={() => <View className="h-3" />}
          contentContainerClassName="px-5 pb-28"
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      )}

      <LendingEntrySheet key={sheet.key} visible={sheet.visible} onClose={sheet.close} />
    </Screen>
  );
}
