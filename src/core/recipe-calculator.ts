/**
 * 入力条件から最適な抽出レシピを統合算出するモジュール
 * SPEC.md §2〜§5 に準拠（純粋関数）
 */

import {
  ABSORPTION_BY_ROAST,
  BASE_TEMP_C_BY_ROAST,
  DEFAULT_POUR_RATE_GPS,
  DEFAULT_SERVING_SIZE_G,
  GRIND_PROFILE_LABELS,
  POUR_ROLE_NOTES,
  TARGET_TDS_PERCENT_BY_STRENGTH,
  TDS_OFFSET_BY_METHOD,
  TEMP_OFFSET_BY_PROCESS,
  TEMP_OFFSET_BY_WATER,
} from './constants';
import { calculateMassBalance, clamp, roundToStep } from './mass-balance';
import { build46Schedule } from './schedule-46';
import type {
  BrewInput,
  BrewMethod,
  BrewRecipe,
  GrinderClicksSpec,
  GrinderModel,
  GrindProfile,
  GrindSetting,
  PourStep,
  RoastLevel,
  StrengthLevel,
  TasteFeedback,
} from './types';

const ROAST_MICRON_OFFSET: Record<RoastLevel, number> = {
  light: -50,
  medium_light: -25,
  medium: 0,
  medium_dark: 30,
  dark: 60,
};

/**
 * 入力から目標仕上がり液量 m_{bev,target} [g] を正規化する
 */
export function resolveTargetBeverageG(input: BrewInput): number {
  if (input.targetBeverageG !== undefined && input.targetBeverageG > 0) {
    return Math.round(clamp(input.targetBeverageG, 60, 1200));
  }
  const servings = clamp(input.servings ?? 2, 1, 8);
  const servingSize = clamp(
    input.servingSizeG ?? DEFAULT_SERVING_SIZE_G,
    80,
    300,
  );
  return Math.round(servings * servingSize);
}

/**
 * 焙煎度・精製・水質・味バランスに応じた推奨湯温 [℃] を算出する
 */
export function calculateWaterTempC(input: BrewInput): number {
  const baseTemp = BASE_TEMP_C_BY_ROAST[input.roastLevel];
  const processOffset = TEMP_OFFSET_BY_PROCESS[input.process ?? 'washed'];
  const waterOffset = TEMP_OFFSET_BY_WATER[input.waterHardnessType ?? 'soft'];
  // 酸味寄り(-1.0)ではやや低め・甘味コク寄り(+1.0)でわずかに高め補正 (±0.5℃)
  const balanceOffset = clamp(input.tasteBalance, -1.0, 1.0) * 0.5;

  const rawTemp = baseTemp + processOffset + waterOffset + balanceOffset;
  return Math.round(clamp(rawTemp, 80, 96));
}

/**
 * 粒度 [μm] から各ミルのクリック数目安を算出する
 */
function estimateGrinderClicks(
  micron: number,
  grinderModel: GrinderModel,
): { text?: string; spec?: GrinderClicksSpec } {
  switch (grinderModel) {
    case 'comandante_c40': {
      // 約 30 μm / click 換算
      const center = Math.round(micron / 30);
      const min = center - 1;
      const max = center + 1;
      return {
        text: `${min}〜${max} clicks`,
        spec: { kind: 'range', min, max },
      };
    }
    case 'timemore_c2': {
      // 約 36 μm / click 換算
      const center = Math.round(micron / 36);
      const min = center - 1;
      const max = center + 1;
      return {
        text: `${min}〜${max} clicks`,
        spec: { kind: 'range', min, max },
      };
    }
    case '1zpresso_k_ultra': {
      // 約 11 μm / click 換算（1回転10目盛り）
      const clicks = Math.round(micron / 11);
      const dial = roundToStep(clicks / 10, 0.1).toFixed(1);
      return {
        text: `ダイヤル約 ${dial}（約 ${clicks} clicks）`,
        spec: { kind: 'dial', dial, clicks },
      };
    }
    case 'generic':
    default:
      return {};
  }
}

/**
 * 器具・焙煎度・総湯量・ミル機種に応じた挽き目設定を算出する (SPEC.md §4.4.3)
 */
export function resolveGrindSetting(params: {
  brewMethod: BrewMethod;
  roastLevel: RoastLevel;
  totalWaterG: number;
  grinderModel?: GrinderModel;
}): GrindSetting {
  const {
    brewMethod,
    roastLevel,
    totalWaterG,
    grinderModel = 'generic',
  } = params;

  let profile: GrindProfile;
  let baseMicron: number;

  switch (brewMethod) {
    case 'v60':
      // 4:6メソッドは落ち切り前提のため通常のペーパードリップより粗め
      profile = 'coarse_to_medium_coarse';
      baseMicron = 880;
      break;
    case 'wave':
      profile = 'coarse_to_medium_coarse';
      baseMicron = 900;
      break;
    case 'french_press':
      profile = 'coarse';
      baseMicron = 1000;
      break;
    case 'aeropress':
      profile = 'medium_fine';
      baseMicron = 650;
      break;
  }

  // 多杯抽出時は過抽出・目詰まり防止のためやや粗めに補正
  const batchOffset = totalWaterG >= 450 ? 35 : totalWaterG <= 180 ? -20 : 0;
  const micronEstimate = Math.round(
    clamp(baseMicron + ROAST_MICRON_OFFSET[roastLevel] + batchOffset, 400, 1200),
  );

  const clicks = estimateGrinderClicks(micronEstimate, grinderModel);

  return {
    profile,
    labelJa: GRIND_PROFILE_LABELS[profile],
    micronEstimate,
    grinderClicks: clicks.text,
    grinderClicksSpec: clicks.spec,
  };
}

/**
 * 浸漬式器具（フレンチプレス・エアロプレス）向けの注湯スケジュールを生成する
 */
function buildImmersionSchedule(params: {
  brewMethod: 'french_press' | 'aeropress';
  totalWaterG: number;
  coffeeDoseG: number;
}): { steps: PourStep[]; estimatedTotalTimeSec: number } {
  const { brewMethod, totalWaterG, coffeeDoseG } = params;
  const roundedTotal = Math.max(5, Math.round(totalWaterG));
  const bloomG = Math.min(
    Math.max(1, Math.round(coffeeDoseG * 2.0)),
    Math.max(1, Math.round(roundedTotal * 0.3)),
  );
  const mainPourG = Math.max(1, roundedTotal - bloomG);
  const adjustedBloomG = roundedTotal - mainPourG;

  const isFrenchPress = brewMethod === 'french_press';
  const secondStepNote = isFrenchPress
    ? '残り湯を注いで蓋をし、4:00でゆっくりプランジャーを下ろす'
    : '残り湯を注いで軽く撹拌し、1:30から30秒かけてプレス';

  const steps: PourStep[] = [
    {
      step: 1,
      startSec: 0,
      pourDurationSec: Math.max(3, Math.round(adjustedBloomG / DEFAULT_POUR_RATE_GPS)),
      addWaterG: adjustedBloomG,
      targetTotalG: adjustedBloomG,
      role: 'bloom_and_flavor_base',
      noteJa: POUR_ROLE_NOTES.bloom_and_flavor_base,
      noteKey: 'bloom_and_flavor_base',
    },
    {
      step: 2,
      startSec: 30,
      pourDurationSec: Math.max(4, Math.round(mainPourG / DEFAULT_POUR_RATE_GPS)),
      addWaterG: mainPourG,
      targetTotalG: adjustedBloomG + mainPourG,
      role: 'immersion_pour',
      noteJa: secondStepNote,
      noteKey: isFrenchPress ? 'french_press_steep' : 'aeropress_press',
    },
  ];

  return {
    steps,
    estimatedTotalTimeSec: isFrenchPress ? 240 : 120,
  };
}

/**
 * 入力条件から最適なコーヒー抽出レシピを算出するメイン純粋関数
 */
export function calculateBrewRecipe(input: BrewInput): BrewRecipe {
  const targetBeverageG = resolveTargetBeverageG(input);
  const clampedBalance = clamp(input.tasteBalance, -1.0, 1.0);

  // 設計目標 EY [%] (19.2% 〜 20.8% の範囲で味バランスに連動)
  const targetEyPercent = roundToStep(20.0 + 0.8 * clampedBalance, 0.1);
  // 設計目標 TDS [%] (濃度レベルと器具特性に連動)
  const targetTdsPercent = roundToStep(
    TARGET_TDS_PERCENT_BY_STRENGTH[input.strengthLevel] +
      TDS_OFFSET_BY_METHOD[input.brewMethod],
    0.01,
  );

  const absorptionRatio = ABSORPTION_BY_ROAST[input.roastLevel];

  const { coffeeDoseG, totalWaterG } = calculateMassBalance({
    targetBeverageG,
    targetEyPercent,
    targetTdsPercent,
    absorptionRatio,
    doseRoundingStepG: 0.1,
  });

  const waterTempC = calculateWaterTempC(input);
  const grindSetting = resolveGrindSetting({
    brewMethod: input.brewMethod,
    roastLevel: input.roastLevel,
    totalWaterG,
    grinderModel: input.grinderModel,
  });

  let pouringSchedule: PourStep[];
  let estimatedTotalTimeSec: number;

  if (input.brewMethod === 'v60' || input.brewMethod === 'wave') {
    const schedule46 = build46Schedule({
      totalWaterG,
      coffeeDoseG,
      balance: clampedBalance,
      strengthLevel: input.strengthLevel,
      daysSinceRoast: input.daysSinceRoast,
    });
    pouringSchedule = schedule46.steps;
    estimatedTotalTimeSec = schedule46.estimatedTotalTimeSec;
  } else {
    const immersion = buildImmersionSchedule({
      brewMethod: input.brewMethod,
      totalWaterG,
      coffeeDoseG,
    });
    pouringSchedule = immersion.steps;
    estimatedTotalTimeSec = immersion.estimatedTotalTimeSec;
  }

  return {
    targetBeverageG,
    coffeeDoseG,
    totalWaterG,
    waterTempC,
    grindSetting,
    pouringSchedule,
    estimatedTotalTimeSec,
    targetEyPercent,
    targetTdsPercent,
    absorptionRatio,
    brewRatio: roundToStep(totalWaterG / coffeeDoseG, 0.1),
  };
}

/**
 * 将来拡張 (SPEC.md §5.1): 単位変換ヘルパー
 */
export function gramsToOunces(grams: number): number {
  return roundToStep(grams / 28.3495, 0.01);
}

export function celsiusToFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

/**
 * 将来拡張 (SPEC.md §5.2): 抽出後の味フィードバックから次回入力条件を補正する純粋関数
 */
export function applyTasteFeedback(
  input: BrewInput,
  feedback: TasteFeedback,
): BrewInput {
  switch (feedback) {
    case 'too_sour':
      return {
        ...input,
        tasteBalance: roundToStep(clamp(input.tasteBalance + 0.25, -1.0, 1.0), 0.05),
      };
    case 'too_bitter':
      return {
        ...input,
        tasteBalance: roundToStep(clamp(input.tasteBalance - 0.25, -1.0, 1.0), 0.05),
      };
    case 'too_weak':
      return {
        ...input,
        strengthLevel: Math.min(3, input.strengthLevel + 1) as StrengthLevel,
      };
    case 'too_strong':
      return {
        ...input,
        strengthLevel: Math.max(1, input.strengthLevel - 1) as StrengthLevel,
      };
    case 'balanced':
    default:
      return { ...input };
  }
}
