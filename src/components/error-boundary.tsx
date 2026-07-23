import Ionicons from '@expo/vector-icons/Ionicons';
import { Component, type PropsWithChildren, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { STRINGS } from '@/constants/strings';
import { colors } from '@/theme/colors';

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Last-resort crash guard (PRD Phase 4). Data lives in storage, so a reset only re-renders. */
export class ErrorBoundary extends Component<PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private readonly handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-bg px-8">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-raised">
          <Ionicons name="alert-circle-outline" size={32} color={colors.inkMuted} />
        </View>
        <Text className="text-center text-xl font-semibold text-ink">{STRINGS.common.error}</Text>
        <Text className="text-center text-sm leading-5 text-ink-soft">
          {STRINGS.common.errorBody}
        </Text>
        <Button label={STRINGS.common.retry} onPress={this.handleRetry} />
      </View>
    );
  }
}
