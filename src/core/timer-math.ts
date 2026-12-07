/**
 * 単調経過ミリ秒（Date.now() 差分）から現在の抽出ステップ状態を算出する純粋関数
 * React / Expo 非依存のため単体テストでドリフト耐性・ステップ遷移を検証可能
 */

import { clamp } from './mass-balance';
import type { PourStep } from './types';

export interface BrewTimerSnapshot {
  /** 経過ミリ秒 [ms] */
  elapsedMs: number;
  /** 経過秒数（切り捨て） [s] */
  elapsedSec: number;
  /** 全体完了までの残り秒数 [s] */
  totalRemainingSec: number;
  /** 全体進捗率 [0.0 〜 1.0] */
  progressRatio: number;
  /** 現在アクティブなステップのインデックス (0始まり、スケジュール空時は -1) */
  currentStepIndex: number;
  /** 現在アクティブなステップ */
  currentStep: PourStep | null;
  /** 次のステップ（最終ステップ時は null） */
  nextStep: PourStep | null;
  /** 現在が注湯アクション推奨時間内かどうか */
  isPouringWindow: boolean;
  /** 現在の注湯アクション推奨時間の残り秒数 [s] */
  pourWindowRemainingSec: number;
  /** 次の注湯開始（最終ステップでは抽出完了）までの残り秒数 [s] */
  secondsUntilNextCheckpoint: number;
  /** 目標抽出完了時間に到達したかどうか */
  isReachedTargetEnd: boolean;
}

/**
 * 基準時刻と累積経過時間から、ドリフトのない現在経過ミリ秒を計算する
 */
export function calculateElapsedMsFromWallClock(params: {
  accumulatedElapsedMs: number;
  runAnchorTimestampMs: number | null;
  nowTimestampMs: number;
}): number {
  const { accumulatedElapsedMs, runAnchorTimestampMs, nowTimestampMs } = params;
  const base = Math.max(0, accumulatedElapsedMs);
  if (runAnchorTimestampMs === null) {
    return base;
  }
  const delta = Math.max(0, nowTimestampMs - runAnchorTimestampMs);
  return base + delta;
}

/**
 * 経過ミリ秒と注湯スケジュールからタイマー表示用スナップショットを算出する
 */
export function computeBrewTimerSnapshot(params: {
  elapsedMs: number;
  steps: readonly PourStep[];
  estimatedTotalTimeSec: number;
}): BrewTimerSnapshot {
  const { elapsedMs, steps, estimatedTotalTimeSec } = params;
  const safeTotalSec = Math.max(1, estimatedTotalTimeSec);
  const totalDurationMs = safeTotalSec * 1000;
  const safeElapsedMs = Math.max(0, elapsedMs);
  const elapsedSec = Math.floor(safeElapsedMs / 1000);
  const isReachedTargetEnd = safeElapsedMs >= totalDurationMs;

  if (steps.length === 0) {
    return {
      elapsedMs: safeElapsedMs,
      elapsedSec,
      totalRemainingSec: Math.max(0, safeTotalSec - elapsedSec),
      progressRatio: clamp(safeElapsedMs / totalDurationMs, 0, 1),
      currentStepIndex: -1,
      currentStep: null,
      nextStep: null,
      isPouringWindow: false,
      pourWindowRemainingSec: 0,
      secondsUntilNextCheckpoint: Math.max(0, safeTotalSec - elapsedSec),
      isReachedTargetEnd,
    };
  }

  let currentStepIndex = 0;
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    if (safeElapsedMs >= steps[i].startSec * 1000) {
      currentStepIndex = i;
      break;
    }
  }

  const currentStep = steps[currentStepIndex];
  const nextStep =
    currentStepIndex + 1 < steps.length ? steps[currentStepIndex + 1] : null;

  const pourEndMs =
    (currentStep.startSec + currentStep.pourDurationSec) * 1000;
  const isPouringWindow = !isReachedTargetEnd && safeElapsedMs < pourEndMs;
  const pourWindowRemainingSec = isPouringWindow
    ? Math.max(0, Math.ceil((pourEndMs - safeElapsedMs) / 1000))
    : 0;

  const nextCheckpointMs =
    nextStep !== null ? nextStep.startSec * 1000 : totalDurationMs;
  const secondsUntilNextCheckpoint = Math.max(
    0,
    Math.ceil((nextCheckpointMs - safeElapsedMs) / 1000),
  );

  const totalRemainingSec = Math.max(
    0,
    Math.ceil((totalDurationMs - safeElapsedMs) / 1000),
  );

  return {
    elapsedMs: safeElapsedMs,
    elapsedSec,
    totalRemainingSec,
    progressRatio: clamp(safeElapsedMs / totalDurationMs, 0, 1),
    currentStepIndex,
    currentStep,
    nextStep,
    isPouringWindow,
    pourWindowRemainingSec,
    secondsUntilNextCheckpoint,
    isReachedTargetEnd,
  };
}

/**
 * 秒数を `MM:SS` 形式にフォーマットする
 */
export function formatSecondsAsMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
