/**
 * 数理モデル：質量保存則とレシピ逆算・収率ダイナミクス
 * SPEC.md §3 に準拠（純粋関数）
 */

export interface MassBalanceParams {
  /** 目標仕上がり液量 m_{bev,target} [g] */
  targetBeverageG: number;
  /** 目標収率 EY [%] (例: 20.0) */
  targetEyPercent: number;
  /** 目標濃度 TDS [%] (例: 1.35) */
  targetTdsPercent: number;
  /** 吸水係数 k_{abs} [g/g] (デフォルト: 2.0) */
  absorptionRatio?: number;
  /** 粉量の丸め単位 [g] (デフォルト: 0.1g、0.5g 等も指定可) */
  doseRoundingStepG?: number;
}

export interface MassBalanceResult {
  /** 必要コーヒー粉量 m_{dry} [g] */
  coffeeDoseG: number;
  /** 必要総投入湯量 m_{w,in} [g]（整数丸め） */
  totalWaterG: number;
  /** 粉に保持される水分量 m_{abs} [g] */
  absorbedWaterG: number;
  /** 溶出固形分量 m_{sol} [g] */
  dissolvedSolidsG: number;
}

export interface ExtractionDynamicsParams {
  /** 粒度目安 d [μm] */
  grindMicrons: number;
  /** 湯温 T [℃] */
  waterTempC: number;
  /** 抽出時間 t [s] */
  brewTimeSec: number;
  /** 湯粉比 R = m_{w,in} / m_{dry} */
  waterToCoffeeRatio: number;
  /** 抽出可能上限 y_{max} (小数: 0.26〜0.30, デフォルト: 0.28) */
  maxYieldFraction?: number;
  /** 基準抽出速度定数 k_{ext} [1/s] (デフォルト: 0.0072) */
  rateConstant?: number;
}

/**
 * 指定ステップ単位への丸め（浮動小数点誤差を抑制）
 */
export function roundToStep(value: number, step: number): number {
  if (step <= 0) {
    return value;
  }
  const inv = 1 / step;
  return Math.round((value + Number.EPSILON) * inv) / inv;
}

/**
 * 数値を [min, max] の範囲にクランプする
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * 目標仕上がり液量・目標EY・目標TDSから必要粉量と投入湯量を逆算する (SPEC.md §3.2)
 *
 * 1. m_{dry} = (c_{target} / y_{target}) * m_{bev,target}
 * 2. m_{w,in} = m_{bev,target} + (k_{abs} - y_{target}) * m_{dry}
 */
export function calculateMassBalance(params: MassBalanceParams): MassBalanceResult {
  const {
    targetBeverageG,
    targetEyPercent,
    targetTdsPercent,
    absorptionRatio = 2.0,
    doseRoundingStepG = 0.1,
  } = params;

  if (targetBeverageG <= 0) {
    throw new RangeError('targetBeverageG must be greater than 0');
  }
  if (targetEyPercent <= 0 || targetEyPercent >= 100) {
    throw new RangeError('targetEyPercent must be between 0 and 100');
  }
  if (targetTdsPercent <= 0 || targetTdsPercent >= targetEyPercent) {
    throw new RangeError('targetTdsPercent must be > 0 and < targetEyPercent');
  }

  const yTarget = targetEyPercent / 100;
  const cTarget = targetTdsPercent / 100;
  const kAbs = clamp(absorptionRatio, 1.0, 3.0);

  const rawDoseG = (cTarget / yTarget) * targetBeverageG;
  const coffeeDoseG = Math.max(
    doseRoundingStepG,
    roundToStep(rawDoseG, doseRoundingStepG),
  );

  const rawTotalWaterG = targetBeverageG + (kAbs - yTarget) * coffeeDoseG;
  const totalWaterG = Math.max(1, Math.round(rawTotalWaterG));

  const absorbedWaterG = roundToStep(kAbs * coffeeDoseG, 0.1);
  const dissolvedSolidsG = roundToStep(yTarget * coffeeDoseG, 0.01);

  return {
    coffeeDoseG,
    totalWaterG,
    absorbedWaterG,
    dissolvedSolidsG,
  };
}

/**
 * 飽和型（指数漸近）モデルによる収率 EY [%] の推定 (SPEC.md §3.3)
 *
 * y(d, T, t, R) = y_{max} * (1 - exp(-k_{ext} * f_{grind}(d) * f_{temp}(T) * f_{ratio}(R) * t))
 */
export function estimateExtractionYieldPercent(
  params: ExtractionDynamicsParams,
): number {
  const {
    grindMicrons,
    waterTempC,
    brewTimeSec,
    waterToCoffeeRatio,
    maxYieldFraction = 0.28,
    rateConstant = 0.0072,
  } = params;

  if (grindMicrons <= 0 || brewTimeSec <= 0 || waterToCoffeeRatio <= 0) {
    return 0;
  }

  // 基準粒度 d_0 = 800 μm, α = 1.15
  const fGrind = (800 / grindMicrons) ** 1.15;
  // 基準温度 90℃ からの温度補正項
  const fTemp = Math.exp(0.025 * (waterTempC - 90));
  // 基準湯粉比 R_0 = 16 に対する濃度勾配維持項
  const fRatio = clamp((waterToCoffeeRatio / 16) ** 0.35, 0.6, 1.4);

  const exponent = -rateConstant * fGrind * fTemp * fRatio * brewTimeSec;
  const yieldFraction = maxYieldFraction * (1 - Math.exp(exponent));

  return roundToStep(yieldFraction * 100, 0.1);
}
