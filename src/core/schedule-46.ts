/**
 * 4:6メソッドに基づく注湯スケジュール算出アルゴリズム
 * SPEC.md §4 に準拠（純粋関数）
 */

import {
  DEFAULT_POUR_RATE_GPS,
  FOUR_SIX_MAX_SHIFT_RATIO,
  POUR_ROLE_NOTES,
} from './constants';
import { clamp } from './mass-balance';
import type {
  PourNoteKey,
  PourRole,
  PourStep,
  Schedule46Result,
  StrengthLevel,
} from './types';

export interface Build46ScheduleParams {
  /** 総投入湯量 W_{total} [g] */
  totalWaterG: number;
  /** コーヒー粉量 m_{dry} [g] */
  coffeeDoseG: number;
  /** 味のバランス指標 b ∈ [-1.0, 1.0] (-1.0: 酸味寄り, 0.0: 標準, +1.0: 甘味寄り) */
  balance?: number;
  /** 濃さレベル N_{60} ∈ {1, 2, 3} */
  strengthLevel?: StrengthLevel | number;
  /** 注湯速度 v_{pour} [g/s] (デフォルト: 9.0) */
  pourRateGps?: number;
  /** 焙煎後経過日数（新鮮な豆の蒸らし時間微調整用、任意） */
  daysSinceRoast?: number;
}

/**
 * 4:6メソッドの注湯スケジュールを生成する (SPEC.md §4.1〜§4.3)
 *
 * 不変条件 (SPEC.md §4.4):
 * - 各ステップの `addWaterG` が常に正（非負）であること
 * - `sum(step.addWaterG) === Math.round(totalWaterG)` が常に成立すること
 */
export function build46Schedule(params: Build46ScheduleParams): Schedule46Result {
  const {
    totalWaterG,
    coffeeDoseG,
    balance = 0.0,
    strengthLevel = 2,
    pourRateGps = DEFAULT_POUR_RATE_GPS,
    daysSinceRoast,
  } = params;

  const roundedTotalWaterG = Math.max(5, Math.round(totalWaterG));
  const safeDoseG = Math.max(0.1, coffeeDoseG);
  const safePourRate = pourRateGps > 0 ? pourRateGps : DEFAULT_POUR_RATE_GPS;

  const w40 = roundedTotalWaterG * 0.4;
  const w60 = roundedTotalWaterG * 0.6;

  // 前半40%: 1投目・2投目の配分
  const clampedB = clamp(balance, -1.0, 1.0);
  const deltaRatio = FOUR_SIX_MAX_SHIFT_RATIO * clampedB;

  // 通常条件では SPEC.md §4.1 の [1.8 * m_dry, W_40 - 10.0] をそのまま適用。
  // 極端な低湯量・高粉量の境界入力時でも第2投が負にならないよう上限を W_40 内に保護する。
  const minSecondPour = Math.min(10.0, w40 * 0.25);
  const upperBloomLimit = Math.max(1.0, w40 - minSecondPour);
  const rawMinBloom = safeDoseG * 1.8;
  const effectiveMinBloom = Math.min(rawMinBloom, upperBloomLimit);
  const maxBloom = Math.max(effectiveMinBloom, upperBloomLimit);

  const w1 = clamp(
    roundedTotalWaterG * (0.2 + deltaRatio),
    effectiveMinBloom,
    maxBloom,
  );
  const w2 = Math.max(0, w40 - w1);

  // 後半60%: 濃度レベルに応じた分割数 N_{60} ∈ {1, 2, 3}
  const n60 = Math.round(clamp(strengthLevel, 1, 3));
  const each60 = w60 / n60;
  const rawPours: number[] = [w1, w2, ...Array<number>(n60).fill(each60)];

  // 整数丸めと合計一致調整
  const pours = rawPours.map((x) => Math.max(1, Math.round(x)));
  const currentSum = pours.reduce((acc, val) => acc + val, 0);
  let diff = roundedTotalWaterG - currentSum;

  // 原則は最終投で差分調整し、万一最終投が 1g 未満になる極端境界のみ後方から分散調整
  for (let i = pours.length - 1; i >= 0 && diff !== 0; i -= 1) {
    const adjustable = Math.max(1 - pours[i], diff);
    pours[i] += adjustable;
    diff -= adjustable;
  }

  // 注湯間隔 Δt = round(clamp(45 * (W_{total} / 300)^0.25, 35, 55))
  const intervalSec = Math.round(
    clamp(45.0 * (roundedTotalWaterG / 300.0) ** 0.25, 35.0, 55.0),
  );

  // 焙煎直後（4日以内）の場合は蒸らし（1投目→2投目間）のみ +5秒のガス抜き猶予を加算
  const bloomExtraSec =
    daysSinceRoast !== undefined && daysSinceRoast >= 0 && daysSinceRoast <= 4
      ? 5
      : 0;

  const steps: PourStep[] = [];
  let cumulativeG = 0;

  for (let idx = 0; idx < pours.length; idx += 1) {
    const stepNumber = idx + 1;
    const addWaterG = pours[idx];
    cumulativeG += addWaterG;

    const startSec =
      idx === 0 ? 0 : idx * intervalSec + bloomExtraSec;
    const pourDurationSec = Math.max(3, Math.round(addWaterG / safePourRate));

    let role: PourRole;
    if (stepNumber === 1) {
      role = 'bloom_and_flavor_base';
    } else if (stepNumber === 2) {
      role = 'acidity_sweetness_balance';
    } else {
      role = 'strength_body_control';
    }

    const baseNote = POUR_ROLE_NOTES[role];
    const isFreshBloom = stepNumber === 1 && bloomExtraSec > 0;
    const noteJa = isFreshBloom
      ? `${baseNote}（新鮮豆のため蒸らし+5秒）`
      : baseNote;
    const noteKey: PourNoteKey = isFreshBloom ? 'bloom_fresh_beans' : role;

    steps.push({
      step: stepNumber,
      startSec,
      pourDurationSec,
      addWaterG,
      targetTotalG: cumulativeG,
      role,
      noteJa,
      noteKey,
    });
  }

  return {
    totalWaterG: cumulativeG,
    grindProfile: 'coarse_to_medium_coarse',
    intervalSec,
    estimatedTotalTimeSec: pours.length * intervalSec + bloomExtraSec,
    steps,
  };
}
