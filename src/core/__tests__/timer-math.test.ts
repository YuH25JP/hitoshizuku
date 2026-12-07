import { describe, expect, it } from '@jest/globals';

import { build46Schedule } from '../schedule-46';
import {
  calculateElapsedMsFromWallClock,
  computeBrewTimerSnapshot,
  formatSecondsAsMmSs,
} from '../timer-math';

describe('timer-math (Date.now() 基準ドリフト防止ロジック)', () => {
  it('一時停止と再開を挟んでも Date.now() 差分から正確な経過ミリ秒を算出する', () => {
    // 0s -> 12.35s 実行して一時停止
    const firstSegment = calculateElapsedMsFromWallClock({
      accumulatedElapsedMs: 0,
      runAnchorTimestampMs: 1_000_000,
      nowTimestampMs: 1_012_350,
    });
    expect(firstSegment).toBe(12_350);

    // 30秒間一時停止したまま (runAnchorTimestampMs === null)
    const whilePaused = calculateElapsedMsFromWallClock({
      accumulatedElapsedMs: firstSegment,
      runAnchorTimestampMs: null,
      nowTimestampMs: 1_042_350,
    });
    expect(whilePaused).toBe(12_350);

    // 再開してさらに 33.15s 経過 -> 計 45.5s
    const afterResume = calculateElapsedMsFromWallClock({
      accumulatedElapsedMs: whilePaused,
      runAnchorTimestampMs: 1_042_350,
      nowTimestampMs: 1_075_500,
    });
    expect(afterResume).toBe(45_500);
  });

  it('経過ミリ秒に応じて現在のステップ・注湯ウィンドウ・次ステップ残り秒数を算出する', () => {
    const schedule = build46Schedule({
      totalWaterG: 300,
      coffeeDoseG: 20,
      balance: 0,
      strengthLevel: 2,
    });
    // steps start at: 0s, 45s, 90s, 135s, total: 180s

    const atStart = computeBrewTimerSnapshot({
      elapsedMs: 2_000,
      steps: schedule.steps,
      estimatedTotalTimeSec: schedule.estimatedTotalTimeSec,
    });
    expect(atStart.currentStepIndex).toBe(0);
    expect(atStart.currentStep?.step).toBe(1);
    expect(atStart.isPouringWindow).toBe(true);
    expect(atStart.secondsUntilNextCheckpoint).toBe(43);

    // setInterval が遅延して一気に 91.2s に飛んでもステップ3へ正確に遷移する
    const afterLag = computeBrewTimerSnapshot({
      elapsedMs: 91_200,
      steps: schedule.steps,
      estimatedTotalTimeSec: schedule.estimatedTotalTimeSec,
    });
    expect(afterLag.currentStepIndex).toBe(2);
    expect(afterLag.currentStep?.step).toBe(3);
    expect(afterLag.nextStep?.step).toBe(4);
    expect(afterLag.secondsUntilNextCheckpoint).toBe(44);

    const atFinish = computeBrewTimerSnapshot({
      elapsedMs: 180_000,
      steps: schedule.steps,
      estimatedTotalTimeSec: schedule.estimatedTotalTimeSec,
    });
    expect(atFinish.isReachedTargetEnd).toBe(true);
    expect(atFinish.totalRemainingSec).toBe(0);
    expect(atFinish.progressRatio).toBe(1);
  });

  it('MM:SS フォーマットが等幅表示向けにゼロ埋めされる', () => {
    expect(formatSecondsAsMmSs(0)).toBe('00:00');
    expect(formatSecondsAsMmSs(65)).toBe('01:05');
    expect(formatSecondsAsMmSs(185)).toBe('03:05');
  });
});
