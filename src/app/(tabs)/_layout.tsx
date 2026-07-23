import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useEffect, type ComponentProps } from 'react';
import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/ui/pressable-scale';
import { STRINGS } from '@/constants/strings';
import { ExpenseEntrySheet } from '@/features/expenses/components/expense-entry-sheet';
import { useSheet } from '@/hooks/use-sheet';
import { playSound } from '@/lib/sound';
import { colors } from '@/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;

/** Derived from expo-router's Tabs so we don't depend on @react-navigation/bottom-tabs directly. */
type BottomTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

interface TabConfig {
  name: string;
  label: string;
  icon: IconName;
  iconActive: IconName;
}

/** Visual order around the center + button: Kharcha · Overview · (+) · Lending · Settings. */
const LEFT_TABS: TabConfig[] = [
  { name: 'index', label: STRINGS.tabs.kharcha, icon: 'grid-outline', iconActive: 'grid' },
  { name: 'overview', label: STRINGS.tabs.overview, icon: 'pie-chart-outline', iconActive: 'pie-chart' },
];
const RIGHT_TABS: TabConfig[] = [
  { name: 'lending', label: STRINGS.tabs.lending, icon: 'wallet-outline', iconActive: 'wallet' },
  { name: 'settings', label: STRINGS.tabs.settings, icon: 'settings-outline', iconActive: 'settings' },
];

function TabItem({
  tab,
  focused,
  onPress,
}: {
  tab: TabConfig;
  focused: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      haptic
      accessibilityRole="tab"
      accessibilityLabel={tab.label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      className={`h-12 w-12 items-center justify-center rounded-full ${
        focused ? 'bg-raised' : ''
      }`}
    >
      <Ionicons
        name={focused ? tab.iconActive : tab.icon}
        size={22}
        color={focused ? colors.ink : colors.inkMuted}
      />
    </PressableScale>
  );
}

/** Icon-only tab bar with the New Expense button at its center (10-second entry, G1). */
function KharcheTabBar({
  state,
  navigation,
  onAddPress,
}: BottomTabBarProps & { onAddPress: () => void }) {
  const insets = useSafeAreaInsets();

  const renderTab = (tab: TabConfig) => {
    const routeIndex = state.routes.findIndex((route) => route.name === tab.name);
    const focused = state.index === routeIndex;
    return (
      <TabItem
        key={tab.name}
        tab={tab}
        focused={focused}
        onPress={() => navigation.navigate(tab.name)}
      />
    );
  };

  return (
    <View
      className="border-t border-line bg-surface pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
    >
      <View className="w-full max-w-2xl flex-row items-center justify-around self-center">
        {LEFT_TABS.map(renderTab)}
        <Animated.View entering={ZoomIn.springify().damping(14).delay(200)}>
          <PressableScale
            haptic="medium"
            accessibilityLabel={STRINGS.kharcha.addExpense}
            onPress={onAddPress}
            className="h-14 w-14 items-center justify-center rounded-full bg-ink"
          >
            <Ionicons name="add" size={30} color={colors.inverse} />
          </PressableScale>
        </Animated.View>
        {RIGHT_TABS.map(renderTab)}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const sheet = useSheet();

  useEffect(() => {
    // The "doors open" moment: a quiet two-note welcome, once per launch.
    playSound('open');
  }, []);

  return (
    <>
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <KharcheTabBar {...props} onAddPress={sheet.open} />}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="lending" />
        <Tabs.Screen name="overview" />
        <Tabs.Screen name="settings" />
      </Tabs>
      <ExpenseEntrySheet key={sheet.key} visible={sheet.visible} onClose={sheet.close} />
    </>
  );
}
