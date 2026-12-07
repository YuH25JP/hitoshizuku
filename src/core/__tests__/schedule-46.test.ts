import { describe, expect, it } from '@jest/globals';

import { build46Schedule } from '../schedule-46';
import type { StrengthLevel } from '../types';

describe('build46Schedule (SPEC.md §4)', () => {
  it('標準300g・balance=0・strengthLevel=2 で均等な4投スケジュールを生成する', () => {
    const schedule = build46Schedule({
      totalWaterG: 300,
      coffeeDoseG: 20,
      balance: 0.0,
      strengthLevel: 2,
    });

    expect(schedule.totalWaterG).toBe(300);
    expect(schedule.grindProfile).toBe('coarse_to_medium_coarse');
    expect(schedule.intervalSec).toBe(45);
    expect(schedule.estimatedTotalTimeSec).toBe(180);
    expect(schedule.steps).toHaveLength(4);
    expect(schedule.steps.map((s) => s.addWaterG)).toEqual([60, 60, 90, 90]);
    expect(schedule.steps.map((s) => s.targetTotalG)).toEqual([60, 120, 210, 300]);
    expect(schedule.steps.map((s) => s.startSec)).toEqual([0, 45, 90, 135]);
  });

  it('酸味寄り(balance=-1.0)では1投目 < 2投目、甘味寄り(balance=+1.0)では1投目 > 2投目となる', () => {
    const acidic = build46Schedule({
      totalWaterG: 300,
      coffeeDoseG: 20,
      balance: -1.0,
      strengthLevel: 2,
    });
    const sweet = build46Schedule({
      totalWaterG: 300,
      coffeeDoseG: 20,
      balance: 1.0,
      strengthLevel: 2,
    });

    expect(acidic.steps[0].addWaterG).toBeLessThan(acidic.steps[1].addWaterG);
    expect(sweet.steps[0].addWaterG).toBeGreaterThan(sweet.steps[1].addWaterG);
    expect(acidic.steps[0].addWaterG + acidic.steps[1].addWaterG).toBe(120);
    expect(sweet.steps[0].addWaterG + sweet.steps[1].addWaterG).toBe(120);
  });

  it('strengthLevel (1, 2, 3) に応じて総ステップ数が 3, 4, 5 に変化する', () => {
    const s1 = build46Schedule({ totalWaterG: 300, coffeeDoseG: 20, strengthLevel: 1 });
    const s2 = build46Schedule({ totalWaterG: 300, coffeeDoseG: 20, strengthLevel: 2 });
    const s3 = build46Schedule({ totalWaterG: 300, coffeeDoseG: 20, strengthLevel: 3 });

    expect(s1.steps).toHaveLength(3);
    expect(s2.steps).toHaveLength(4);
    expect(s3.steps).toHaveLength(5);
  });

  it('境界値グリッド検証: 湯量 150g〜600g・balance端値・strengthLevel 全組合せで非負かつ合計一致を満たす (SPEC.md §4.4.2)', () => {
    const waterAmounts = [150, 181, 225, 280, 300, 333, 450, 527, 600];
    const balances = [-1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5];
    const strengths: StrengthLevel[] = [1, 2, 3];

    for (const totalWaterG of waterAmounts) {
      const coffeeDoseG = totalWaterG / 15.5;
      for (const balance of balances) {
        for (const strengthLevel of strengths) {
          const result = build46Schedule({
            totalWaterG,
            coffeeDoseG,
            balance,
            strengthLevel,
          });

          const sumAddWater = result.steps.reduce(
            (sum, step) => sum + step.addWaterG,
            0,
          );

          expect(sumAddWater).toBe(Math.round(totalWaterG));
          expect(result.totalWaterG).toBe(Math.round(totalWaterG));
          expect(result.intervalSec).toBeGreaterThanOrEqual(35);
          expect(result.intervalSec).toBeLessThanOrEqual(55);

          for (const step of result.steps) {
            expect(step.addWaterG).toBeGreaterThan(0);
            expect(step.pourDurationSec).toBeGreaterThanOrEqual(3);
          }

          expect(result.steps[result.steps.length - 1].targetTotalG).toBe(
            Math.round(totalWaterG),
          );
        }
      }
    }
  });

  it('極端な高粉量・低湯量の異常境界でもステップ湯量が負にならない', () => {
    const extreme = build46Schedule({
      totalWaterG: 150,
      coffeeDoseG: 40, // 1.8 * 40 = 72g > W_40 (60g)
      balance: 1.0,
      strengthLevel: 3,
    });

    const sum = extreme.steps.reduce((acc, s) => acc + s.addWaterG, 0);
    expect(sum).toBe(150);
    for (const step of extreme.steps) {
      expect(step.addWaterG).toBeGreaterThan(0);
    }
  });
});
