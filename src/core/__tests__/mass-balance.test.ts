import { describe, expect, it } from '@jest/globals';

import {
  calculateMassBalance,
  estimateExtractionYieldPercent,
  roundToStep,
} from '../mass-balance';

describe('calculateMassBalance (SPEC.md §3.2)', () => {
  it('目標仕上がり液量・目標EY・目標TDSから必要粉量と総湯量を逆算する', () => {
    // m_bev = 250g, EY = 20.0% (0.20), TDS = 1.35% (0.0135), k_abs = 2.0
    // m_dry = (0.0135 / 0.20) * 250 = 16.875 -> 16.9g (0.1g丸め)
    // m_w,in = 250 + (2.0 - 0.20) * 16.9 = 280.42 -> 280g
    const result = calculateMassBalance({
      targetBeverageG: 250,
      targetEyPercent: 20.0,
      targetTdsPercent: 1.35,
      absorptionRatio: 2.0,
      doseRoundingStepG: 0.1,
    });

    expect(result.coffeeDoseG).toBe(16.9);
    expect(result.totalWaterG).toBe(280);
    expect(result.absorbedWaterG).toBe(33.8);
    expect(result.dissolvedSolidsG).toBe(3.38);
  });

  it('0.5g単位の粉量丸めにも対応する', () => {
    const result = calculateMassBalance({
      targetBeverageG: 250,
      targetEyPercent: 20.0,
      targetTdsPercent: 1.35,
      absorptionRatio: 2.0,
      doseRoundingStepG: 0.5,
    });

    expect(result.coffeeDoseG).toBe(17.0);
    expect(result.totalWaterG).toBe(281);
  });

  it('不正な境界値に対して RangeError を送出する', () => {
    expect(() =>
      calculateMassBalance({
        targetBeverageG: 0,
        targetEyPercent: 20,
        targetTdsPercent: 1.35,
      }),
    ).toThrow(RangeError);

    expect(() =>
      calculateMassBalance({
        targetBeverageG: 250,
        targetEyPercent: 0,
        targetTdsPercent: 1.35,
      }),
    ).toThrow(RangeError);

    expect(() =>
      calculateMassBalance({
        targetBeverageG: 250,
        targetEyPercent: 15,
        targetTdsPercent: 16,
      }),
    ).toThrow(RangeError);
  });
});

describe('estimateExtractionYieldPercent (SPEC.md §3.3)', () => {
  it('細挽き・高温・長時間ほど推定収率(EY)が単調増加し上限 y_max に漸近する', () => {
    const base = {
      grindMicrons: 850,
      waterTempC: 90,
      brewTimeSec: 180,
      waterToCoffeeRatio: 16,
    };

    const baseEy = estimateExtractionYieldPercent(base);
    const finerEy = estimateExtractionYieldPercent({
      ...base,
      grindMicrons: 650,
    });
    const hotterEy = estimateExtractionYieldPercent({
      ...base,
      waterTempC: 95,
    });
    const longerEy = estimateExtractionYieldPercent({
      ...base,
      brewTimeSec: 260,
    });
    const veryLongEy = estimateExtractionYieldPercent({
      ...base,
      brewTimeSec: 3600,
      maxYieldFraction: 0.28,
    });

    expect(baseEy).toBeGreaterThan(15);
    expect(finerEy).toBeGreaterThan(baseEy);
    expect(hotterEy).toBeGreaterThan(baseEy);
    expect(longerEy).toBeGreaterThan(baseEy);
    expect(veryLongEy).toBeLessThanOrEqual(28.0);
  });

  it('roundToStep が浮動小数点誤差を抑えて丸める', () => {
    expect(roundToStep(16.85, 0.1)).toBe(16.9);
    expect(roundToStep(16.74, 0.5)).toBe(16.5);
  });
});
