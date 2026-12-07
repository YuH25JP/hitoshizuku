import type {
  BrewInput,
  BrewMethod,
  CoffeeProcess,
  GrinderModel,
  GrindProfile,
  PourRole,
  RoastLevel,
  StrengthLevel,
  WaterHardnessType,
} from './types';

/** 1杯あたりの標準仕上がり液量 [g] */
export const DEFAULT_SERVING_SIZE_G = 150;

/** 標準の注湯速度 v_{pour} [g/s] (SPEC.md §4.2: 8.0〜10.0 g/s) */
export const DEFAULT_POUR_RATE_GPS = 9.0;

/** 4:6メソッド前半シフト最大係数 r_{max} (SPEC.md §4.1) */
export const FOUR_SIX_MAX_SHIFT_RATIO = 0.067;

/** デフォルト入力条件 */
export const DEFAULT_BREW_INPUT: BrewInput = {
  brewMethod: 'v60',
  servings: 2,
  servingSizeG: DEFAULT_SERVING_SIZE_G,
  roastLevel: 'medium_light',
  tasteBalance: 0.0,
  strengthLevel: 2,
  process: 'washed',
  daysSinceRoast: 14,
  grinderModel: 'generic',
  waterHardnessType: 'soft',
};

/** 抽出器具の表示ラベル */
export const BREW_METHOD_LABELS: Record<BrewMethod, string> = {
  v60: 'HARIO V60',
  wave: 'Kalita Wave',
  french_press: 'フレンチプレス',
  aeropress: 'エアロプレス',
};

/** 焙煎度の表示ラベル */
export const ROAST_LEVEL_LABELS: Record<RoastLevel, string> = {
  light: '浅煎り',
  medium_light: '中浅煎り',
  medium: '中煎り',
  medium_dark: '中深煎り',
  dark: '深煎り',
};

/** 濃さレベルの表示ラベル */
export const STRENGTH_LEVEL_LABELS: Record<StrengthLevel, string> = {
  1: 'すっきり（薄め）',
  2: 'バランス（標準）',
  3: 'リッチ（濃いめ）',
};

/** 精製方法の表示ラベル */
export const PROCESS_LABELS: Record<CoffeeProcess, string> = {
  washed: 'ウォッシュド',
  natural: 'ナチュラル',
  honey: 'ハニー',
  anaerobic: 'アナエロビック',
};

/** 水質区分の表示ラベル */
export const WATER_HARDNESS_LABELS: Record<WaterHardnessType, string> = {
  soft: '軟水',
  medium: '中硬水',
  hard: '硬水',
};

/** ミル機種の表示ラベル */
export const GRINDER_MODEL_LABELS: Record<GrinderModel, string> = {
  generic: '指定なし（粒度目安）',
  comandante_c40: 'Comandante C40',
  timemore_c2: 'TIMEMORE C2 / C3',
  '1zpresso_k_ultra': '1Zpresso K-Ultra',
};

/** 焙煎度ごとの吸水係数 k_{abs} [g/g] (SPEC.md §3.1: 1.8〜2.2) */
export const ABSORPTION_BY_ROAST: Record<RoastLevel, number> = {
  light: 1.85,
  medium_light: 1.92,
  medium: 2.0,
  medium_dark: 2.08,
  dark: 2.15,
};

/** 焙煎度ごとの基準湯温 [℃] */
export const BASE_TEMP_C_BY_ROAST: Record<RoastLevel, number> = {
  light: 93,
  medium_light: 91,
  medium: 89,
  medium_dark: 86,
  dark: 83,
};

/** 精製方法による湯温補正 [℃] */
export const TEMP_OFFSET_BY_PROCESS: Record<CoffeeProcess, number> = {
  washed: 0,
  honey: -0.5,
  natural: -1,
  anaerobic: -1.5,
};

/** 水質による湯温補正 [℃] */
export const TEMP_OFFSET_BY_WATER: Record<WaterHardnessType, number> = {
  soft: 0,
  medium: -0.5,
  hard: -1,
};

/** 濃さレベル別の基準目標濃度 TDS [%] */
export const TARGET_TDS_PERCENT_BY_STRENGTH: Record<StrengthLevel, number> = {
  1: 1.2,
  2: 1.35,
  3: 1.5,
};

/** 器具別のTDS微調整 [%] */
export const TDS_OFFSET_BY_METHOD: Record<BrewMethod, number> = {
  v60: 0,
  wave: 0,
  french_press: 0.03,
  aeropress: 0.05,
};

/** 挽き目プロファイルの日本語ラベル */
export const GRIND_PROFILE_LABELS: Record<GrindProfile, string> = {
  fine: '細挽き',
  medium_fine: '中細挽き',
  medium: '中挽き',
  medium_coarse: '中粗挽き',
  coarse_to_medium_coarse: '中粗挽き〜粗挽き（4:6落ち切り）',
  coarse: '粗挽き',
};

/** 注湯ステップ役割の日本語説明 */
export const POUR_ROLE_NOTES: Record<PourRole, string> = {
  bloom_and_flavor_base: '蒸らし・香気と酸味の土台づくり',
  acidity_sweetness_balance: '酸味と甘味のバランス決定（前半40%完了）',
  strength_body_control: '濃度とボディの調整（後半60%）',
  immersion_pour: '湯を注いで撹拌・浸漬開始',
  steep_and_press: '浸漬完了後にゆっくりプレス',
};
