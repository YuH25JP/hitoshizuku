import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Platform } from 'react-native';

import type { PourStep } from '@/core';

/**
 * 抽出ガイド時の触覚（および将来の音声）フィードバック用インターフェース (MOBILE_SPEC.md §3)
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
  /** フィードバックの有効/無効（デフォルト: true） */
  enabled?: boolean;
  /** カスタム実装アダプタ（音声通知併用やテストモック差し替え用） */
  adapter?: BrewFeedbackAdapter;
}

/**
 * 抽出タイマーと連携するフィードバックアダプタを取得するフック
 */
export function useBrewFeedback(
  options: UseBrewFeedbackOptions = {},
): BrewFeedbackAdapter {
  const { enabled = true, adapter = expoHapticsFeedbackAdapter } = options;

  return useMemo(
    () => (enabled ? adapter : noopBrewFeedbackAdapter),
    [enabled, adapter],
  );
}
