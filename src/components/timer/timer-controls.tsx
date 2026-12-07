import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import type { BrewTimerStatus } from '@/hooks/use-brew-timer';
import { useTheme } from '@/hooks/use-theme';

export interface TimerControlsProps {
  status: BrewTimerStatus;
  onToggle: () => void;
  onReset: () => void;
  onSkipNext: () => void;
  onSkipPrevious: () => void;
}

export function TimerControls({
  status,
  onToggle,
  onReset,
  onSkipNext,
  onSkipPrevious,
}: TimerControlsProps) {
  const theme = useTheme();

  let primaryLabel = '抽出スタート';
  if (status === 'running') {
    primaryLabel = '一時停止';
  } else if (status === 'paused') {
    primaryLabel = '抽出を再開';
  } else if (status === 'completed') {
    primaryLabel = 'もう一度スタート';
  }

  return (
    <View style={styles.wrapper}>
      {/* 片手操作向けの大型メインボタン (56pt) */}
      <Pressable
        accessibilityRole="button"
        onPress={onToggle}
        style={({ pressed }) => [
          styles.primaryButton,
          {
            backgroundColor:
              status === 'running' ? theme.backgroundSelected : theme.accent,
            borderColor: status === 'running' ? theme.border : theme.accent,
            opacity: pressed ? 0.85 : 1,
          },
        ]}>
        <Text
          style={[
            styles.primaryButtonText,
            {
              color: status === 'running' ? theme.text : theme.onAccent,
            },
          ]}>
          {primaryLabel}
        </Text>
      </Pressable>

      {/* サブ操作行 (全て 48pt >= 44pt) */}
      <View style={styles.secondaryRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onSkipPrevious}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
              opacity: pressed ? 0.75 : 1,
            },
          ]}>
          <Text style={[styles.secondaryText, { color: theme.text }]}>
            ◀ 前ステップ
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={status === 'completed'}
          onPress={onSkipNext}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
              opacity: status === 'completed' ? 0.45 : pressed ? 0.75 : 1,
            },
          ]}>
          <Text style={[styles.secondaryText, { color: theme.text }]}>
            次へスキップ ▶
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onReset}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
              opacity: pressed ? 0.75 : 1,
            },
          ]}>
          <Text style={[styles.secondaryText, { color: theme.danger }]}>
            リセット
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
  primaryButton: {
    minHeight: 58,
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '800',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  secondaryButton: {
    flex: 1,
    minHeight: Math.max(48, MinTouchTarget),
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  secondaryText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
