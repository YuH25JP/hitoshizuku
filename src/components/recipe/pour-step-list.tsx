import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { formatSecondsAsMmSs, type PourStep } from '@/core';
import { useTheme } from '@/hooks/use-theme';
import { getPourStepNote } from '@/i18n/core-labels';

export interface PourStepListProps {
  steps: readonly PourStep[];
  activeStepNumber?: number;
}

export function PourStepList({ steps, activeStepNumber }: PourStepListProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
        },
      ]}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        {t('pourStepList.title', { count: steps.length })}
      </Text>

      <View style={styles.list}>
        {steps.map((step) => {
          const isActive = activeStepNumber === step.step;
          const isCompleted =
            activeStepNumber !== undefined && step.step < activeStepNumber;

          return (
            <View
              key={step.step}
              style={[
                styles.stepRow,
                {
                  backgroundColor: isActive
                    ? theme.accentSoft
                    : theme.background,
                  borderColor: isActive ? theme.accent : theme.border,
                  opacity: isCompleted ? 0.65 : 1,
                },
              ]}>
              <View style={styles.leftColumn}>
                <View
                  style={[
                    styles.stepBadge,
                    {
                      backgroundColor: isActive
                        ? theme.accent
                        : theme.backgroundSelected,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.stepBadgeText,
                      {
                        color: isActive ? theme.onAccent : theme.text,
                      },
                    ]}>
                    {t('pourStepList.stepBadge', { step: step.step })}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.timeText,
                    { color: theme.text },
                  ]}>
                  {t('pourStepList.startTime', {
                    time: formatSecondsAsMmSs(step.startSec),
                  })}
                </Text>
              </View>

              <View style={styles.rightColumn}>
                <View style={styles.waterRow}>
                  <Text
                    selectable
                    style={[styles.totalWaterText, { color: theme.text }]}>
                    {t('pourStepList.totalWater', { grams: step.targetTotalG })}
                  </Text>
                  <Text
                    selectable
                    style={[styles.addWaterText, { color: theme.accent }]}>
                    {t('pourStepList.addWaterDetail', {
                      addG: step.addWaterG,
                      durationSec: step.pourDurationSec,
                    })}
                  </Text>
                </View>
                <Text
                  style={[styles.noteText, { color: theme.textSecondary }]}>
                  {getPourStepNote(t, step)}
                </Text>
              </View>
            </View>
          );
        })}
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
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  list: {
    gap: Spacing.two,
  },
  stepRow: {
    flexDirection: 'row',
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: 12,
    gap: 12,
    alignItems: 'center',
  },
  leftColumn: {
    alignItems: 'center',
    gap: 4,
    minWidth: 64,
  },
  stepBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  rightColumn: {
    flex: 1,
    gap: 4,
  },
  waterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: 6,
  },
  totalWaterText: {
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  addWaterText: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  noteText: {
    fontSize: 12,
    lineHeight: 17,
  },
});
