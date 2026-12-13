import {
  setAudioModeAsync,
  useAudioPlayer,
  type AudioPlayer,
  type AudioSource,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';

import type { PourStep } from '@/core';

const TIMER_CHIME_SOURCE: AudioSource = require('../../assets/sounds/timer-chime.wav');

/**
 * 抽出ガイド時の触覚・音声フィードバック用インターフェース (MOBILE_SPEC.md §3)
 */
export interface BrewFeedbackAdapter {
  /** 抽出開始（1投目開始）時の通知 */
  onBrewStart(step: PourStep): Promise<void> | void;
  /** 次の注湯ステップへ切り替わった時の通知 */
  onStepChange(step: PourStep): Promise<void> | void;
  /** 各ステップの注湯目安秒数が完了した時の控えめな通知 */
  onPourWindowEnd(step: PourStep): Promise<void> | void;
  /** 全抽出スケジュール完了時の通知 */
  onBrewComplete(): Promise<void> | void;
  /** ボタン操作（一時停止・スキップ等）時の軽いフィードバック */
  onControlTap(): Promise<void> | void;
}

async function runHapticSafely(fn: () => Promise<void>): Promise<void> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !('vibrate' in navigator)) {
    return;
  }
  try {
    await fn();
  } catch {
    // 非対応端末・シミュレータでの例外を無視
  }
}

async function playTimerChimeSafely(player: AudioPlayer): Promise<void> {
  try {
    await player.seekTo(0);
    player.play();
  } catch {
    // 非対応端末・シミュレータ・Web自動再生制限での例外を無視
  }
}

/**
 * expo-haptics を用いた標準触覚フィードバック実装
 */
export const expoHapticsFeedbackAdapter: BrewFeedbackAdapter = {
  async onBrewStart(): Promise<void> {
    await runHapticSafely(() =>
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
    );
  },
  async onStepChange(): Promise<void> {
    // ドリッパーやスケール注視中でも気づきやすい Warning パターン振動
    await runHapticSafely(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
    );
  },
  async onPourWindowEnd(): Promise<void> {
    await runHapticSafely(() => Haptics.selectionAsync());
  },
  async onBrewComplete(): Promise<void> {
    await runHapticSafely(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    );
  },
  async onControlTap(): Promise<void> {
    await runHapticSafely(() => Haptics.selectionAsync());
  },
};

/** 無音・無振動の No-op アダプタ（設定OFF時やテスト用） */
export const noopBrewFeedbackAdapter: BrewFeedbackAdapter = {
  onBrewStart: () => {},
  onStepChange: () => {},
  onPourWindowEnd: () => {},
  onBrewComplete: () => {},
  onControlTap: () => {},
};

export interface UseBrewFeedbackOptions {
  /** フィードバック全体の有効/無効（デフォルト: true） */
  enabled?: boolean;
  /** 触覚フィードバックの有効/無効（未指定時は `enabled` に従う） */
  hapticsEnabled?: boolean;
  /** 音声フィードバックの有効/無効（デフォルト: false。タイマーイベント時のみ再生） */
  soundEnabled?: boolean;
  /** カスタム実装アダプタ（テストモック差し替え等） */
  adapter?: BrewFeedbackAdapter;
}

/**
 * 抽出タイマーと連携するフィードバックアダプタを取得するフック
 */
export function useBrewFeedback(
  options: UseBrewFeedbackOptions = {},
): BrewFeedbackAdapter {
  const {
    enabled = true,
    hapticsEnabled = true,
    soundEnabled = false,
    adapter,
  } = options;

  const isHapticsActive = enabled && hapticsEnabled;
  const isSoundActive = enabled && soundEnabled && adapter === undefined;

  const chimePlayer = useAudioPlayer(isSoundActive ? TIMER_CHIME_SOURCE : null);

  useEffect(() => {
    if (!isSoundActive) {
      return;
    }
    void setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
    }).catch(() => {
      // 非対応環境での例外を無視
    });
  }, [isSoundActive]);

  return useMemo(() => {
    if (!enabled) {
      return noopBrewFeedbackAdapter;
    }
    if (adapter !== undefined) {
      return adapter;
    }
    if (!isHapticsActive && !isSoundActive) {
      return noopBrewFeedbackAdapter;
    }
    if (isHapticsActive && !isSoundActive) {
      return expoHapticsFeedbackAdapter;
    }

    const triggerTimerFeedback = async (
      hapticFn: (step?: PourStep) => Promise<void> | void,
      step?: PourStep,
    ): Promise<void> => {
      const tasks: (Promise<void> | void)[] = [];
      if (isHapticsActive) {
        tasks.push(hapticFn(step));
      }
      if (isSoundActive) {
        tasks.push(playTimerChimeSafely(chimePlayer));
      }
      await Promise.all(tasks);
    };

    return {
      onBrewStart: (step) =>
        triggerTimerFeedback(
          () => expoHapticsFeedbackAdapter.onBrewStart(step),
          step,
        ),
      onStepChange: (step) =>
        triggerTimerFeedback(
          () => expoHapticsFeedbackAdapter.onStepChange(step),
          step,
        ),
      onPourWindowEnd: (step) =>
        triggerTimerFeedback(
          () => expoHapticsFeedbackAdapter.onPourWindowEnd(step),
          step,
        ),
      onBrewComplete: () =>
        triggerTimerFeedback(() => expoHapticsFeedbackAdapter.onBrewComplete()),
      // ボタン操作は振動のみ（サウンドはタイマーイベント専用）
      onControlTap: () =>
        isHapticsActive ? expoHapticsFeedbackAdapter.onControlTap() : undefined,
    };
  }, [adapter, chimePlayer, enabled, isHapticsActive, isSoundActive]);
}
