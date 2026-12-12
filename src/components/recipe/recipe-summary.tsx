import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { formatSecondsAsMmSs, type BrewRecipe } from '@/core';
import { useTheme } from '@/hooks/use-theme';
import {
  formatGrinderClicks,
  getGrindProfileLabel,
} from '@/i18n/core-labels';

export interface RecipeSummaryProps {
  recipe: BrewRecipe;
}

export function RecipeSummary({ recipe }: RecipeSummaryProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const grinderClicksText = formatGrinderClicks(t, recipe.grindSetting);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
        },
      ]}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {t('recipeSummary.title')}
        </Text>
        <View
          style={[
            styles.ratioBadge,
            { backgroundColor: theme.accentSoft },
          ]}>
          <Text
            selectable
            style={[styles.ratioText, { color: theme.accent }]}>
            {t('recipeSummary.brewRatio', {
              ratio: recipe.brewRatio.toFixed(1),
            })}
          </Text>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View
          style={[
            styles.metricBox,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            {t('recipeSummary.coffeeDose')}
          </Text>
          <Text
            selectable
            style={[styles.metricValue, { color: theme.text }]}>
            {recipe.coffeeDoseG.toFixed(1)}
            <Text style={styles.metricUnit}> {t('common.gramsUnit')}</Text>
          </Text>
        </View>

        <View
          style={[
            styles.metricBox,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            {t('recipeSummary.totalWater')}
          </Text>
          <Text
            selectable
            style={[styles.metricValue, { color: theme.text }]}>
            {recipe.totalWaterG}
            <Text style={styles.metricUnit}> {t('common.gramsUnit')}</Text>
          </Text>
        </View>

        <View
          style={[
            styles.metricBox,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            {t('recipeSummary.waterTemp')}
          </Text>
          <Text
            selectable
            style={[styles.metricValue, { color: theme.accent }]}>
            {recipe.waterTempC}
            <Text style={styles.metricUnit}> {t('common.celsiusUnit')}</Text>
          </Text>
        </View>

        <View
          style={[
            styles.metricBox,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            {t('recipeSummary.estimatedTime')}
          </Text>
          <Text
            selectable
            style={[styles.metricValue, { color: theme.text }]}>
            {formatSecondsAsMmSs(recipe.estimatedTotalTimeSec)}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.detailBox,
          { backgroundColor: theme.background, borderColor: theme.border },
        ]}>
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
            {t('recipeSummary.grindGuide')}
          </Text>
          <Text
            selectable
            style={[styles.detailValue, { color: theme.text }]}>
            {t('recipeSummary.grindValue', {
              label: getGrindProfileLabel(t, recipe.grindSetting.profile),
              micron: recipe.grindSetting.micronEstimate,
            })}
          </Text>
        </View>

        {grinderClicksText !== undefined && (
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              {t('recipeSummary.grinderDial')}
            </Text>
            <Text
              selectable
              style={[styles.detailValue, { color: theme.accent }]}>
              {grinderClicksText}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
            {t('recipeSummary.designTarget')}
          </Text>
          <Text
            selectable
            style={[styles.detailValue, { color: theme.textSecondary }]}>
            {t('recipeSummary.designTargetValue', {
              beverageG: recipe.targetBeverageG,
              ey: recipe.targetEyPercent.toFixed(1),
              tds: recipe.targetTdsPercent.toFixed(2),
            })}
          </Text>
        </View>
      </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  ratioBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratioText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metricBox: {
    flexGrow: 1,
    flexBasis: '46%',
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  metricUnit: {
    fontSize: 15,
    fontWeight: '600',
  },
  detailBox: {
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 84,
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
