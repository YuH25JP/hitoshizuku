import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import {
  BREW_METHOD_LABELS,
  DEFAULT_SERVING_SIZE_G,
  GRINDER_MODEL_LABELS,
  PROCESS_LABELS,
  resolveTargetBeverageG,
  ROAST_LEVEL_LABELS,
  STRENGTH_LEVEL_LABELS,
  WATER_HARDNESS_LABELS,
  type BrewInput,
  type BrewMethod,
  type CoffeeProcess,
  type GrinderModel,
  type RoastLevel,
  type StrengthLevel,
  type WaterHardnessType,
} from '@/core';
import { useTheme } from '@/hooks/use-theme';

export interface RecipeFormProps {
  input: BrewInput;
  onChange: (patch: Partial<BrewInput>) => void;
}

const BREW_METHODS: BrewMethod[] = ['v60', 'wave', 'french_press', 'aeropress'];
const ROAST_LEVELS: RoastLevel[] = [
  'light',
  'medium_light',
  'medium',
  'medium_dark',
  'dark',
];
const STRENGTH_LEVELS: StrengthLevel[] = [1, 2, 3];
const TASTE_BALANCE_PRESETS: { value: number; label: string }[] = [
  { value: -1.0, label: '酸味' },
  { value: -0.5, label: 'やや酸味' },
  { value: 0.0, label: '標準' },
  { value: 0.5, label: 'やや甘味' },
  { value: 1.0, label: '甘味・コク' },
];
const SERVING_PRESETS = [1, 2, 3, 4];
const PROCESSES: CoffeeProcess[] = ['washed', 'natural', 'honey', 'anaerobic'];
const WATER_TYPES: WaterHardnessType[] = ['soft', 'medium', 'hard'];
const GRINDERS: GrinderModel[] = [
  'generic',
  'comandante_c40',
  'timemore_c2',
  '1zpresso_k_ultra',
];

export function RecipeForm({ input, onChange }: RecipeFormProps) {
  const theme = useTheme();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const currentBeverageG = resolveTargetBeverageG(input);

  const handleSelectServings = (servings: number) => {
    onChange({
      servings,
      servingSizeG: DEFAULT_SERVING_SIZE_G,
      targetBeverageG: servings * DEFAULT_SERVING_SIZE_G,
    });
  };

  const handleAdjustBeverageG = (delta: number) => {
    const next = Math.max(100, Math.min(900, currentBeverageG + delta));
    onChange({
      targetBeverageG: next,
      servings: undefined,
    });
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
        },
      ]}>
      {/* 抽出器具 */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.label, { color: theme.text }]}>抽出器具</Text>
        <View style={styles.chipWrap}>
          {BREW_METHODS.map((method) => {
            const selected = input.brewMethod === method;
            return (
              <Pressable
                key={method}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => onChange({ brewMethod: method })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.accent : theme.background,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? theme.onAccent : theme.text },
                  ]}>
                  {BREW_METHOD_LABELS[method]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 杯数・目標仕上がり液量 */}
      <View style={styles.fieldGroup}>
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.text }]}>
            仕上がり量（杯数）
          </Text>
          <Text
            selectable
            style={[styles.valueHighlight, { color: theme.accent }]}>
            {currentBeverageG} g
          </Text>
        </View>
        <View style={styles.row}>
          {SERVING_PRESETS.map((cups) => {
            const targetG = cups * DEFAULT_SERVING_SIZE_G;
            const selected = currentBeverageG === targetG;
            return (
              <Pressable
                key={cups}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => handleSelectServings(cups)}
                style={[
                  styles.flexChip,
                  {
                    backgroundColor: selected ? theme.accent : theme.background,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? theme.onAccent : theme.text },
                  ]}>
                  {cups}杯
                </Text>
                <Text
                  style={[
                    styles.subChipText,
                    {
                      color: selected ? theme.onAccent : theme.textSecondary,
                    },
                  ]}>
                  {targetG}g
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.stepperRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleAdjustBeverageG(-15)}
            style={[
              styles.stepperButton,
              { backgroundColor: theme.background, borderColor: theme.border },
            ]}>
            <Text style={[styles.stepperText, { color: theme.text }]}>
              − 15g
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleAdjustBeverageG(15)}
            style={[
              styles.stepperButton,
              { backgroundColor: theme.background, borderColor: theme.border },
            ]}>
            <Text style={[styles.stepperText, { color: theme.text }]}>
              + 15g
            </Text>
          </Pressable>
        </View>
      </View>

      {/* 焙煎度 */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.label, { color: theme.text }]}>焙煎度</Text>
        <View style={styles.chipWrap}>
          {ROAST_LEVELS.map((roast) => {
            const selected = input.roastLevel === roast;
            return (
              <Pressable
                key={roast}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => onChange({ roastLevel: roast })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.accent : theme.background,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? theme.onAccent : theme.text },
                  ]}>
                  {ROAST_LEVEL_LABELS[roast]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 味のバランス (4:6 前半配分) */}
      <View style={styles.fieldGroup}>
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.text }]}>
            味のバランス（酸味 ↔ 甘味）
          </Text>
          <Text style={[styles.metaValue, { color: theme.textSecondary }]}>
            {input.tasteBalance > 0
              ? `+${input.tasteBalance.toFixed(1)}`
              : input.tasteBalance.toFixed(1)}
          </Text>
        </View>
        <View style={styles.chipWrap}>
          {TASTE_BALANCE_PRESETS.map((preset) => {
            const selected = Math.abs(input.tasteBalance - preset.value) < 0.05;
            return (
              <Pressable
                key={preset.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => onChange({ tasteBalance: preset.value })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.accent : theme.background,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? theme.onAccent : theme.text },
                  ]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 濃さ・ボディ (4:6 後半分割数) */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.label, { color: theme.text }]}>濃さ・ボディ</Text>
        <View style={styles.row}>
          {STRENGTH_LEVELS.map((level) => {
            const selected = input.strengthLevel === level;
            return (
              <Pressable
                key={level}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => onChange({ strengthLevel: level })}
                style={[
                  styles.flexChip,
                  {
                    backgroundColor: selected ? theme.accent : theme.background,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? theme.onAccent : theme.text },
                  ]}>
                  {STRENGTH_LEVEL_LABELS[level]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 詳細オプション（任意入力） */}
      <Pressable
        accessibilityRole="button"
        onPress={() => setShowAdvanced((prev) => !prev)}
        style={[
          styles.advancedToggle,
          { borderColor: theme.border, backgroundColor: theme.background },
        ]}>
        <Text style={[styles.advancedToggleText, { color: theme.textSecondary }]}>
          {showAdvanced
            ? '▲ 詳細条件（精製・ミル・水質・経過日数）を閉じる'
            : '▼ 詳細条件（精製・ミル・水質・経過日数）を設定'}
        </Text>
      </Pressable>

      {showAdvanced && (
        <View style={styles.advancedSection}>
          {/* 精製方法 */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>精製方法</Text>
            <View style={styles.chipWrap}>
              {PROCESSES.map((proc) => {
                const selected = (input.process ?? 'washed') === proc;
                return (
                  <Pressable
                    key={proc}
                    accessibilityRole="button"
                    onPress={() => onChange({ process: proc })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? theme.accent
                          : theme.background,
                        borderColor: selected ? theme.accent : theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? theme.onAccent : theme.text },
                      ]}>
                      {PROCESS_LABELS[proc]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ミル機種 */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>ミル機種</Text>
            <View style={styles.chipWrap}>
              {GRINDERS.map((grinder) => {
                const selected = (input.grinderModel ?? 'generic') === grinder;
                return (
                  <Pressable
                    key={grinder}
                    accessibilityRole="button"
                    onPress={() => onChange({ grinderModel: grinder })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? theme.accent
                          : theme.background,
                        borderColor: selected ? theme.accent : theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? theme.onAccent : theme.text },
                      ]}>
                      {GRINDER_MODEL_LABELS[grinder]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 水質 */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>水質</Text>
            <View style={styles.row}>
              {WATER_TYPES.map((water) => {
                const selected = (input.waterHardnessType ?? 'soft') === water;
                return (
                  <Pressable
                    key={water}
                    accessibilityRole="button"
                    onPress={() => onChange({ waterHardnessType: water })}
                    style={[
                      styles.flexChip,
                      {
                        backgroundColor: selected
                          ? theme.accent
                          : theme.background,
                        borderColor: selected ? theme.accent : theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? theme.onAccent : theme.text },
                      ]}>
                      {WATER_HARDNESS_LABELS[water]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 焙煎後経過日数 */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.text }]}>
                焙煎後の経過日数
              </Text>
              <Text style={[styles.metaValue, { color: theme.accent }]}>
                {input.daysSinceRoast ?? 14} 日目
              </Text>
            </View>
            <View style={styles.stepperRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  onChange({
                    daysSinceRoast: Math.max(1, (input.daysSinceRoast ?? 14) - 2),
                  })
                }
                style={[
                  styles.stepperButton,
                  { backgroundColor: theme.background, borderColor: theme.border },
                ]}>
                <Text style={[styles.stepperText, { color: theme.text }]}>
                  − 2日（新鮮）
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  onChange({
                    daysSinceRoast: Math.min(60, (input.daysSinceRoast ?? 14) + 2),
                  })
                }
                style={[
                  styles.stepperButton,
                  { backgroundColor: theme.background, borderColor: theme.border },
                ]}>
                <Text style={[styles.stepperText, { color: theme.text }]}>
                  + 2日（エイジング）
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  valueHighlight: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  chip: {
    minHeight: MinTouchTarget,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flexChip: {
    flex: 1,
    minHeight: MinTouchTarget,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  subChipText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  stepperRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  stepperButton: {
    flex: 1,
    minHeight: MinTouchTarget,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperText: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  advancedToggle: {
    minHeight: MinTouchTarget,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  advancedToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  advancedSection: {
    gap: Spacing.three,
    paddingTop: Spacing.one,
  },
});
