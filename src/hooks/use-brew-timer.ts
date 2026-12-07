import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  calculateElapsedMsFromWallClock,
  computeBrewTimerSnapshot,
  type BrewTimerSnapshot,
  type PourStep,
} from '@/core';

import {
  noopBrewFeedbackAdapter,
  type BrewFeedbackAdapter,
} from './use-brew-feedback';

export type BrewTimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface UseBrewTimerOptions {
  /** 注湯ステップ配列 */
  steps: readonly PourStep[];
  /** 目標抽出完了時間 [s] */
  estimatedTotalTimeSec: number;
  /** 触覚・音声フィードバックアダプタ */
  feedback?: BrewFeedbackAdapter;
  /** 抽出完了時コールバック（実抽出秒数を受け取る） */
  onComplete?: (actualDurationSec: number) => void;
  /** 更新間隔 [ms]（表示更新頻度。時刻計算自体は Date.now() 基準のためドリフトしない） */
  tickIntervalMs?: number;
  /** 時刻取得関数（デフォルト: Date.now、テスト差し替え可） */
  clock?: () => number;
}

export interface UseBrewTimerReturn extends BrewTimerSnapshot {
  status: BrewTimerStatus;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  skipToNextStep: () => void;
  skipToPreviousStep: () => void;
}

/**
 * `Date.now()` 基準で経過時間を算出し、時刻ドリフトを防止する抽出タイマーフック (MOBILE_SPEC.md §3)
 */
export function useBrewTimer(options: UseBrewTimerOptions): UseBrewTimerReturn {
  const {
    steps,
    estimatedTotalTimeSec,
    feedback = noopBrewFeedbackAdapter,
    onComplete,
    tickIntervalMs = 100,
    clock = Date.now,
  } = options;

  const [status, setStatus] = useState<BrewTimerStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  // 一時停止・スキップまでに確定した累積経過時間 [ms]
  const accumulatedElapsedMsRef = useRef<number>(0);
  // 現在走行中セグメントの開始タイムスタンプ (Date.now())
  const runAnchorTimestampMsRef = useRef<number | null>(null);
  // 前回通知済みステップインデックスと注湯ウィンドウ状態の追跡
  const prevStepIndexRef = useRef<number>(0);
  const prevIsPouringRef = useRef<boolean>(false);

  const feedbackRef = useRef<BrewFeedbackAdapter>(feedback);
  const onCompleteRef = useRef<typeof onComplete>(onComplete);

  useEffect(() => {
    feedbackRef.current = feedback;
    onCompleteRef.current = onComplete;
  }, [feedback, onComplete]);

  const totalDurationMs = Math.max(1, estimatedTotalTimeSec) * 1000;

  const syncElapsed = useCallback(() => {
    const now = clock();
    const nextElapsedMs = calculateElapsedMsFromWallClock({
      accumulatedElapsedMs: accumulatedElapsedMsRef.current,
      runAnchorTimestampMs: runAnchorTimestampMsRef.current,
      nowTimestampMs: now,
    });

    if (nextElapsedMs >= totalDurationMs) {
      accumulatedElapsedMsRef.current = totalDurationMs;
      runAnchorTimestampMsRef.current = null;
      setElapsedMs(totalDurationMs);
      setStatus('completed');
      void feedbackRef.current.onBrewComplete();
      onCompleteRef.current?.(Math.round(totalDurationMs / 1000));
      return;
    }

    const nextSnapshot = computeBrewTimerSnapshot({
      elapsedMs: nextElapsedMs,
      steps,
      estimatedTotalTimeSec,
    });

    if (
      nextSnapshot.currentStepIndex > prevStepIndexRef.current &&
      nextSnapshot.currentStep !== null
    ) {
      prevStepIndexRef.current = nextSnapshot.currentStepIndex;
      prevIsPouringRef.current = nextSnapshot.isPouringWindow;
      void feedbackRef.current.onStepChange(nextSnapshot.currentStep);
    } else if (
      prevIsPouringRef.current &&
      !nextSnapshot.isPouringWindow &&
      nextSnapshot.currentStep !== null
    ) {
      prevIsPouringRef.current = false;
      void feedbackRef.current.onPourWindowEnd(nextSnapshot.currentStep);
    } else {
      prevIsPouringRef.current = nextSnapshot.isPouringWindow;
    }

    setElapsedMs(nextElapsedMs);
  }, [clock, estimatedTotalTimeSec, steps, totalDurationMs]);

  useEffect(() => {
    if (status !== 'running') {
      return;
    }

    const timerId = setInterval(syncElapsed, tickIntervalMs);
    return () => {
      clearInterval(timerId);
    };
  }, [status, syncElapsed, tickIntervalMs]);

  const start = useCallback(() => {
    const now = clock();
    if (status === 'running') {
      return;
    }

    if (status === 'completed') {
      accumulatedElapsedMsRef.current = 0;
      prevStepIndexRef.current = 0;
    }

    const isStartingFromBeginning = accumulatedElapsedMsRef.current === 0;
    runAnchorTimestampMsRef.current = now;
    setStatus('running');

    if (isStartingFromBeginning && steps.length > 0) {
      prevStepIndexRef.current = 0;
      prevIsPouringRef.current = true;
      void feedbackRef.current.onBrewStart(steps[0]);
    } else {
      void feedbackRef.current.onControlTap();
    }
  }, [clock, status, steps]);

  const pause = useCallback(() => {
    if (status !== 'running') {
      return;
    }
    const now = clock();
    const currentElapsed = calculateElapsedMsFromWallClock({
      accumulatedElapsedMs: accumulatedElapsedMsRef.current,
      runAnchorTimestampMs: runAnchorTimestampMsRef.current,
      nowTimestampMs: now,
    });
    accumulatedElapsedMsRef.current = currentElapsed;
    runAnchorTimestampMsRef.current = null;
    setElapsedMs(currentElapsed);
    setStatus('paused');
    void feedbackRef.current.onControlTap();
  }, [clock, status]);

  const toggle = useCallback(() => {
    if (status === 'running') {
      pause();
    } else {
      start();
    }
  }, [pause, start, status]);

  const reset = useCallback(() => {
    accumulatedElapsedMsRef.current = 0;
    runAnchorTimestampMsRef.current = null;
    prevStepIndexRef.current = 0;
    prevIsPouringRef.current = false;
    setElapsedMs(0);
    setStatus('idle');
    void feedbackRef.current.onControlTap();
  }, []);

  const snapshot = useMemo(
    () =>
      computeBrewTimerSnapshot({
        elapsedMs,
        steps,
        estimatedTotalTimeSec,
      }),
    [elapsedMs, estimatedTotalTimeSec, steps],
  );

  const skipToNextStep = useCallback(() => {
    if (steps.length === 0 || status === 'completed') {
      return;
    }

    const nextIdx = snapshot.currentStepIndex + 1;
    if (nextIdx >= steps.length) {
      accumulatedElapsedMsRef.current = totalDurationMs;
      runAnchorTimestampMsRef.current = null;
      setElapsedMs(totalDurationMs);
      setStatus('completed');
      void feedbackRef.current.onBrewComplete();
      onCompleteRef.current?.(Math.round(totalDurationMs / 1000));
      return;
    }

    const targetStep = steps[nextIdx];
    const targetMs = targetStep.startSec * 1000;
    accumulatedElapsedMsRef.current = targetMs;
    if (status === 'running') {
      runAnchorTimestampMsRef.current = clock();
    }
    prevStepIndexRef.current = nextIdx;
    prevIsPouringRef.current = true;
    setElapsedMs(targetMs);
    void feedbackRef.current.onStepChange(targetStep);
  }, [clock, snapshot.currentStepIndex, status, steps, totalDurationMs]);

  const skipToPreviousStep = useCallback(() => {
    if (steps.length === 0) {
      return;
    }

    const currentStep = steps[Math.max(0, snapshot.currentStepIndex)];
    const timeIntoCurrentStepMs = elapsedMs - currentStep.startSec * 1000;
    // 現在のステップ開始から2秒以上経過していれば現ステップ先頭へ、それ以外は前のステップへ戻る
    const targetIdx =
      timeIntoCurrentStepMs > 2000
        ? Math.max(0, snapshot.currentStepIndex)
        : Math.max(0, snapshot.currentStepIndex - 1);

    const targetStep = steps[targetIdx];
    const targetMs = targetStep.startSec * 1000;
    accumulatedElapsedMsRef.current = targetMs;

    if (status === 'completed') {
      runAnchorTimestampMsRef.current = null;
      setStatus('paused');
    } else if (status === 'running') {
      runAnchorTimestampMsRef.current = clock();
    }

    prevStepIndexRef.current = targetIdx;
    prevIsPouringRef.current = true;
    setElapsedMs(targetMs);
    void feedbackRef.current.onControlTap();
  }, [clock, elapsedMs, snapshot.currentStepIndex, status, steps]);

  return {
    ...snapshot,
    status,
    isRunning: status === 'running',
    start,
    pause,
    toggle,
    reset,
    skipToNextStep,
    skipToPreviousStep,
  };
}
