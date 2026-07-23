import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { STRINGS } from '@/constants/strings';
import { requestNotificationPermission } from '@/lib/notifications';
import { useSettingsStore } from '@/store/settings';
import { colors } from '@/theme/colors';

interface Slide {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}

const SLIDES: readonly Slide[] = STRINGS.onboarding.slides;

/**
 * 3-slide first-launch intro. The last slide is the notification rationale
 * (PRD §8.1: explain why before requesting permission on Android 13+).
 */
export default function OnboardingScreen() {
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);
  const { width: windowWidth } = useWindowDimensions();
  // The screen column is capped on tablet/desktop — page by measured width, not window width.
  const [width, setWidth] = useState(windowWidth);

  const isLast = index === SLIDES.length - 1;

  const finish = async (askPermission: boolean) => {
    if (askPermission) {
      // App degrades gracefully if denied (PRD §8.2) — proceed either way.
      await requestNotificationPermission();
    }
    completeOnboarding();
  };

  const goNext = () => {
    // Advance state directly — programmatic scrolls don't fire momentum events on web.
    setIndex(index + 1);
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  return (
    <Screen>
      <View className="flex-row justify-end px-5 py-2">
        {!isLast ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => void finish(false)}
            hitSlop={8}
            className="min-h-[44px] justify-center px-2"
          >
            <Text className="text-sm font-semibold text-ink-muted">
              {STRINGS.onboarding.skip}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList<Slide>
        ref={listRef}
        data={SLIDES}
        keyExtractor={(slide) => slide.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onMomentumScrollEnd={(event) => {
          setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
        }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View className="items-center justify-center gap-6 px-10" style={{ width }}>
            <Animated.View entering={FadeInDown.duration(400)}>
              <View className="h-28 w-28 items-center justify-center rounded-full bg-raised">
                <Ionicons name={item.icon} size={44} color={colors.ink} />
              </View>
            </Animated.View>
            <Text className="text-center text-2xl font-bold tracking-tight text-ink">
              {item.title}
            </Text>
            <Text className="text-center text-base leading-6 text-ink-soft">{item.body}</Text>
          </View>
        )}
      />

      <View className="gap-6 px-8 pb-10">
        <View className="flex-row justify-center gap-2">
          {SLIDES.map((slide, dotIndex) => (
            <View
              key={slide.title}
              className={`h-2 rounded-full ${
                dotIndex === index ? 'w-6 bg-ink' : 'w-2 bg-line'
              }`}
            />
          ))}
        </View>

        {isLast ? (
          <View className="gap-2">
            <Button
              label={STRINGS.onboarding.enableReminders}
              onPress={() => void finish(true)}
            />
            <Button
              label={STRINGS.onboarding.maybeLater}
              variant="ghost"
              onPress={() => void finish(false)}
            />
          </View>
        ) : (
          <Button label={STRINGS.onboarding.next} onPress={goNext} />
        )}
      </View>
    </Screen>
  );
}
