/**
 * コアドメイン型定義（React / Expo 非依存）
 * SPEC.md §2〜§5 に準拠
 */

/** 抽出器具 */
export type BrewMethod = 'v60' | 'wave' | 'french_press' | 'aeropress';

/** 焙煎度 */
export type RoastLevel =
  | 'light'
  | 'medium_light'
  | 'medium'
  | 'medium_dark'
  | 'dark';

/** 濃度・ボディ指標 (1: すっきり/薄め, 2: 標準, 3: 濃厚/濃いめ) */
export type StrengthLevel = 1 | 2 | 3;

/** 精製方法 */
export type CoffeeProcess = 'washed' | 'natural' | 'honey' | 'anaerobic';

/** 水質区分 */
export type WaterHardnessType = 'soft' | 'medium' | 'hard';

/** 対応ミル機種 */
export type GrinderModel =
  | 'generic'
  | 'comandante_c40'
  | 'timemore_c2'
  | '1zpresso_k_ultra';

/** 挽き目プロファイル区分 */
export type GrindProfile =
  | 'fine'
  | 'medium_fine'
  | 'medium'
  | 'medium_coarse'
  | 'coarse_to_medium_coarse'
  | 'coarse';

/** 注湯ステップの役割識別子 */
export type PourRole =
  | 'bloom_and_flavor_base'
  | 'acidity_sweetness_balance'
  | 'strength_body_control'
  | 'immersion_pour'
  | 'steep_and_press';

/** 注湯ステップメモの多言語キー識別子 */
export type PourNoteKey =
  | PourRole
  | 'bloom_fresh_beans'
  | 'french_press_steep'
  | 'aeropress_press';

/** ミルクリック数表示用の構造化メタデータ */
export type GrinderClicksSpec =
  | { kind: 'range'; min: number; max: number }
  | { kind: 'dial'; dial: string; clicks: number };

/** 将来拡張用: 単位系 (SPEC.md §5.1) */
export type MassUnit = 'g' | 'oz';
export type TemperatureUnit = 'C' | 'F';

/** 将来拡張用: 抽出後フィードバック種別 (SPEC.md §5.2) */
export type TasteFeedback =
  | 'too_sour'
  | 'too_bitter'
  | 'too_weak'
  | 'too_strong'
  | 'balanced';

/**
 * レシピ算出の入力条件 (SPEC.md §2.2)
 * `targetBeverageG` または `servings` のいずれかで仕上がり液量を指定する。
 */
export interface BrewInput {
  /** 抽出器具 */
  brewMethod: BrewMethod;
  /** 杯数（targetBeverageG 未指定時に使用。1杯 = servingSizeG） */
  servings?: number;
  /** 1杯あたりの基準仕上がり液量 [g]（デフォルト: 150g） */
  servingSizeG?: number;
  /** 目標仕上がり液量 m_{bev,target} [g]（指定時は servings より優先） */
  targetBeverageG?: number;
  /** 焙煎度 */
  roastLevel: RoastLevel;
  /** 味のバランス指標 b ∈ [-1.0, 1.0] (-1.0: 酸味寄り, 0.0: バランス, +1.0: 甘味・苦味寄り) */
  tasteBalance: number;
  /** 濃さ・ボディの指標 (1: 薄め, 2: 標準, 3: 濃いめ) */
  strengthLevel: StrengthLevel;

  // --- 任意入力（未入力時はデフォルト値を適用） ---
  /** 精製方法（デフォルト: 'washed'） */
  process?: CoffeeProcess;
  /** 焙煎後経過日数（デフォルト: 14日） */
  daysSinceRoast?: number;
  /** ミル機種（デフォルト: 'generic'） */
  grinderModel?: GrinderModel;
  /** 水質区分（デフォルト: 'soft'） */
  waterHardnessType?: WaterHardnessType;
}

/** 挽き目の算出結果 */
export interface GrindSetting {
  /** 粗さプロファイル */
  profile: GrindProfile;
  /** 日本語表示名 */
  labelJa: string;
  /** 想定粒度目安 [μm] */
  micronEstimate: number;
  /** 選択ミルのクリック数目安（generic 時は undefined） */
  grinderClicks?: string;
  /** 選択ミルのクリック数目安（多言語表示用の構造化データ） */
  grinderClicksSpec?: GrinderClicksSpec;
}

/** 注湯スケジュールの1ステップ (SPEC.md §2.3, §4.3) */
export interface PourStep {
  /** ステップ番号 (1始まり) */
  step: number;
  /** ステップ開始秒数 [s] */
  startSec: number;
  /** 注湯にかける目安秒数 [s] */
  pourDurationSec: number;
  /** このステップでの追加投入湯量 [g] */
  addWaterG: number;
  /** このステップ完了時点の目標累計湯量 [g] */
  targetTotalG: number;
  /** ステップの役割識別子 */
  role: PourRole;
  /** UI表示用の日本語役割メモ */
  noteJa: string;
  /** UI表示用の多言語メモキー */
  noteKey?: PourNoteKey;
}

/** 4:6スケジュール単体出力 (SPEC.md §4.3) */
export interface Schedule46Result {
  totalWaterG: number;
  grindProfile: GrindProfile;
  intervalSec: number;
  estimatedTotalTimeSec: number;
  steps: PourStep[];
}

/** 算出された抽出レシピ全体 (SPEC.md §2.3) */
export interface BrewRecipe {
  /** 正規化済みの目標仕上がり液量 [g] */
  targetBeverageG: number;
  /** コーヒー粉量 m_{dry} [g] */
  coffeeDoseG: number;
  /** 総投入湯量 m_{w,in} [g] */
  totalWaterG: number;
  /** 推奨湯温 T [℃] */
  waterTempC: number;
  /** 挽き目設定 */
  grindSetting: GrindSetting;
  /** 注湯スケジュール */
  pouringSchedule: PourStep[];
  /** 目標抽出完了時間 [s] */
  estimatedTotalTimeSec: number;
  /** 設計上の目標収率 EY [%] (例: 20.0) */
  targetEyPercent: number;
  /** 設計上の目標濃度 TDS [%] (例: 1.35) */
  targetTdsPercent: number;
  /** 適用された吸水係数 k_{abs} [g/g] */
  absorptionRatio: number;
  /** 湯粉比 (totalWaterG / coffeeDoseG) */
  brewRatio: number;
}
