import { Host, Slider } from '@expo/ui';
import type { TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import {
  DEFAULT_SERVING_SIZE_G,
  resolveTargetBeverageG,
  type BrewInput,
  type BrewMethod,
  type CoffeeProcess,
  type GrinderModel,
  type RoastLevel,
  type StrengthLevel,
  type WaterHardnessType,
} from '@/core';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import {
  getBrewMethodLabel,
  getGrinderModelLabel,
  getProcessLabel,
  getRoastLevelLabel,
  getStrengthLevelLabel,
  getWaterHardnessLabel,
} from '@/i18n/core-labels';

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
const PROCESSES: CoffeeProcess[] = ['washed', 'natural', 'honey', 'anaerobic'];
const WATER_TYPES: WaterHardnessType[] = ['soft', 'medium', 'hard'];
const GRINDERS: GrinderModel[] = [
  'generic',
  'comandante_c40',
  'timemore_c2',
  '1zpresso_k_ultra',
];

const BEVERAGE_MIN_G = 100;
const BEVERAGE_MAX_G = 900;
const BEVERAGE_STEP_G = 15;

const DAYS_SINCE_ROAST_MIN = 1;
const DAYS_SINCE_ROAST_MAX = 60;

function formatTasteBalanceLabel(t: TFunction, balance: number): string {
  if (balance <= -0.65) {
    return t('recipeForm.tasteBalanceLabels.acidity');
  }
  if (balance <= -0.2) {
    return t('recipeForm.tasteBalanceLabels.slightlyAcidity');
  }
  if (balance < 0.2) {
    return t('recipeForm.tasteBalanceLabels.balanced');
  }
  if (balance < 0.65) {
    return t('recipeForm.tasteBalanceLabels.slightlySweet');
  }
  return t('recipeForm.tasteBalanceLabels.sweetBody');
}

function formatCupsLabel(t: TFunction, beverageG: number): string {
  const cups = beverageG / DEFAULT_SERVING_SIZE_G;
  const formatted = cups.toFixed(1).replace(/\.0$/, '');
  return t('recipeForm.approxCups', { count: formatted });
}

interface SliderFieldProps {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  minLabel: string;
  midLabel?: string;
  maxLabel: string;
  onValueChange: (value: number) => void;
}

function SliderField({
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  minLabel,
  midLabel,
  maxLabel,
  onValueChange,
}: SliderFieldProps) {
  const theme = useTheme();
  const colorScheme = useColorScheme();

  return (
    <View style={styles.fieldGroup}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        <Text
          selectable
          style={[styles.valueHighlight, { color: theme.accent }]}>
          {valueLabel}
        </Text>
      </View>

      <Host
        matchContents={{ vertical: true }}
        colorScheme={colorScheme}
        seedColor={theme.accent}
        style={styles.sliderHost}>
        <Slider
          value={value}
          min={min}
          max={max}
          step={step}
          onValueChange={onValueChange}
        />
      </Host>

      <View style={styles.scaleRow}>
        <Text style={[styles.scaleLabel, { color: theme.textSecondary }]}>
          {minLabel}
        </Text>
        {midLabel !== undefined && (
          <Text
            style={[
              styles.scaleLabel,
              styles.scaleLabelCenter,
              { color: theme.textSecondary },
            ]}>
            {midLabel}
          </Text>
        )}
        <Text
          style={[
            styles.scaleLabel,
            styles.scaleLabelRight,
            { color: theme.textSecondary },
          ]}>
          {maxLabel}
        </Text>
      </View>
    </View>
  );
}

export function RecipeForm({ input, onChange }: RecipeFormProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const currentBeverageG = Math.max(
    BEVERAGE_MIN_G,
    Math.min(BEVERAGE_MAX_G, resolveTargetBeverageG(input)),
  );
  const currentRoastIndex = Math.max(0, ROAST_LEVELS.indexOf(input.roastLevel));
  const currentDaysSinceRoast = Math.max(
    DAYS_SINCE_ROAST_MIN,
    Math.min(DAYS_SINCE_ROAST_MAX, input.daysSinceRoast ?? 14),
  );

  const formattedTasteBalance =
    input.tasteBalance > 0
      ? `+${input.tasteBalance.toFixed(1)}`
      : input.tasteBalance.toFixed(1);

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
        <Text style={[styles.label, { color: theme.text }]}>
          {t('recipeForm.brewMethod')}
        </Text>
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
                  {getBrewMethodLabel(t, method)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 仕上がり量 */}
      <SliderField
        label={t('recipeForm.targetBeverage')}
        valueLabel={t('recipeForm.targetBeverageValue', {
          grams: currentBeverageG,
          cups: formatCupsLabel(t, currentBeverageG),
        })}
        value={currentBeverageG}
        min={BEVERAGE_MIN_G}
        max={BEVERAGE_MAX_G}
        step={BEVERAGE_STEP_G}
        minLabel="100g"
        midLabel="500g"
        maxLabel="900g"
        onValueChange={(nextValue) => {
          const snapped = Math.max(
            BEVERAGE_MIN_G,
            Math.min(BEVERAGE_MAX_G, Math.round(nextValue)),
          );
          if (snapped !== currentBeverageG) {
            onChange({
              targetBeverageG: snapped,
              servings: undefined,
            });
          }
        }}
      />

      {/* 焙煎度 */}
      <SliderField
        label={t('recipeForm.roastLevel')}
        valueLabel={getRoastLevelLabel(t, input.roastLevel)}
        value={currentRoastIndex}
        min={0}
        max={ROAST_LEVELS.length - 1}
        step={1}
        minLabel={t('recipeForm.roastMin')}
        midLabel={t('recipeForm.roastMid')}
        maxLabel={t('recipeForm.roastMax')}
        onValueChange={(nextValue) => {
          const index = Math.max(
            0,
            Math.min(ROAST_LEVELS.length - 1, Math.round(nextValue)),
          );
          const nextRoast = ROAST_LEVELS[index];
          if (nextRoast !== input.roastLevel) {
            onChange({ roastLevel: nextRoast });
          }
        }}
      />

      {/* 味のバランス (4:6 前半配分) */}
      <SliderField
        label={t('recipeForm.tasteBalance')}
        valueLabel={t('recipeForm.tasteBalanceValue', {
          label: formatTasteBalanceLabel(t, input.tasteBalance),
          value: formattedTasteBalance,
        })}
        value={input.tasteBalance}
        min={-1}
        max={1}
        step={0.1}
        minLabel={t('recipeForm.tasteMin')}
        midLabel={t('recipeForm.tasteMid')}
        maxLabel={t('recipeForm.tasteMax')}
        onValueChange={(nextValue) => {
          const rounded = Math.round(nextValue * 10) / 10;
          const clamped = Math.max(-1, Math.min(1, rounded));
          const normalized = Object.is(clamped, -0) ? 0 : clamped;
          if (normalized !== input.tasteBalance) {
            onChange({ tasteBalance: normalized });
          }
        }}
      />

      {/* 濃さ・ボディ (4:6 後半分割数) */}
      <SliderField
        label={t('recipeForm.strength')}
        valueLabel={getStrengthLevelLabel(t, input.strengthLevel)}
        value={input.strengthLevel}
        min={1}
        max={3}
        step={1}
        minLabel={t('recipeForm.strengthMin')}
        midLabel={t('recipeForm.strengthMid')}
        maxLabel={t('recipeForm.strengthMax')}
        onValueChange={(nextValue) => {
          const clamped = Math.max(
            1,
            Math.min(3, Math.round(nextValue)),
          ) as StrengthLevel;
          if (clamped !== input.strengthLevel) {
            onChange({ strengthLevel: clamped });
          }
        }}
      />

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
            ? t('recipeForm.advancedOpen')
            : t('recipeForm.advancedClosed')}
        </Text>
      </Pressable>

      {showAdvanced && (
        <View style={styles.advancedSection}>
          {/* 精製方法 */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              {t('recipeForm.process')}
            </Text>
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
                      {getProcessLabel(t, proc)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ミル機種 */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              {t('recipeForm.grinderModel')}
            </Text>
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
                      {getGrinderModelLabel(t, grinder)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 水質 */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              {t('recipeForm.waterHardness')}
            </Text>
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
                      {getWaterHardnessLabel(t, water)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 焙煎後経過日数 */}
          <SliderField
            label={t('recipeForm.daysSinceRoast')}
            valueLabel={t('recipeForm.daysSinceRoastValue', {
              count: currentDaysSinceRoast,
            })}
            value={currentDaysSinceRoast}
            min={DAYS_SINCE_ROAST_MIN}
            max={DAYS_SINCE_ROAST_MAX}
            step={1}
            minLabel={t('recipeForm.daysMin')}
            midLabel={t('recipeForm.daysMid')}
            maxLabel={t('recipeForm.daysMax')}
            onValueChange={(nextValue) => {
              const clamped = Math.max(
                DAYS_SINCE_ROAST_MIN,
                Math.min(DAYS_SINCE_ROAST_MAX, Math.round(nextValue)),
              );
              if (clamped !== currentDaysSinceRoast) {
                onChange({ daysSinceRoast: clamped });
              }
            }}
          />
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
    gap: Spacing.one,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  valueHighlight: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sliderHost: {
    width: '100%',
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scaleLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  scaleLabelCenter: {
    textAlign: 'center',
  },
  scaleLabelRight: {
    textAlign: 'right',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingTop: Spacing.one,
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
