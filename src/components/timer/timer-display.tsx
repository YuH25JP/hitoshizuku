import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { formatSecondsAsMmSs, type PourStep } from '@/core';
import type { BrewTimerStatus } from '@/hooks/use-brew-timer';
import { useTheme } from '@/hooks/use-theme';
import { getPourStepNote } from '@/i18n/core-labels';

export interface TimerDisplayProps {
  status: BrewTimerStatus;
  totalSteps: number;
  currentStep: PourStep | null;
  nextStep: PourStep | null;
  elapsedSec: number;
  estimatedTotalTimeSec: number;
  secondsUntilNextCheckpoint: number;
  isPouringWindow: boolean;
  pourWindowRemainingSec: number;
  progressRatio: number;
}

export function TimerDisplay({
  status,
  totalSteps,
  currentStep,
  nextStep,
  elapsedSec,
  estimatedTotalTimeSec,
  secondsUntilNextCheckpoint,
  isPouringWindow,
  pourWindowRemainingSec,
  progressRatio,
}: TimerDisplayProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  let statusLabel = t('timerDisplay.statusReady');
  let statusBg: string = theme.backgroundSelected;
  let statusText: string = theme.text;

  if (status === 'completed') {
    statusLabel = t('timerDisplay.statusCompleted');
    statusBg = theme.success;
    statusText = '#FFFFFF';
  } else if (status === 'paused') {
    statusLabel = t('timerDisplay.statusPaused');
    statusBg = theme.backgroundSelected;
    statusText = theme.text;
  } else if (status === 'running' && isPouringWindow) {
    statusLabel = t('timerDisplay.statusPouring', {
      seconds: pourWindowRemainingSec,
    });
    statusBg = theme.accent;
    statusText = theme.onAccent;
  } else if (status === 'running') {
    statusLabel = t('timerDisplay.statusWaiting');
    statusBg = theme.accentSoft;
    statusText = theme.accent;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
        },
      ]}>
      {/* ステータスバッジ */}
      <View style={[styles.statusBanner, { backgroundColor: statusBg }]}>
        <Text style={[styles.statusText, { color: statusText }]}>
          {statusLabel}
        </Text>
      </View>

      {/* 現在ステップ & スケール目標重量 */}
      {currentStep !== null && (
        <View style={styles.heroBlock}>
          <Text style={[styles.stepCounter, { color: theme.textSecondary }]}>
            {t('timerDisplay.stepCounter', {
              current: currentStep.step,
              total: totalSteps,
            })}
          </Text>

          <View style={styles.weightBox}>
            <Text style={[styles.weightCaption, { color: theme.textSecondary }]}>
              {t('timerDisplay.scaleTargetCaption')}
            </Text>
            <Text
              selectable
              style={[styles.targetWeightValue, { color: theme.text }]}>
              {currentStep.targetTotalG}
              <Text style={styles.weightUnit}> {t('common.gramsUnit')}</Text>
            </Text>
            <View
              style={[
                styles.addWaterPill,
                { backgroundColor: theme.accentSoft },
              ]}>
              <Text
                selectable
                style={[styles.addWaterPillText, { color: theme.accent }]}>
                {t('timerDisplay.currentPourPill', {
                  grams: currentStep.addWaterG,
                })}
              </Text>
            </View>
          </View>

          <Text style={[styles.roleNote, { color: theme.textSecondary }]}>
            {getPourStepNote(t, currentStep)}
          </Text>
        </View>
      )}

      {/* カウントダウン & 経過時間 */}
      <View
        style={[
          styles.clocksRow,
          { backgroundColor: theme.background, borderColor: theme.border },
        ]}>
        <View style={styles.clockCell}>
          <Text style={[styles.clockLabel, { color: theme.textSecondary }]}>
            {nextStep !== null
              ? t('timerDisplay.nextCheckpointLabel')
              : t('timerDisplay.remainingToFinishLabel')}
          </Text>
          <Text style={[styles.primaryClock, { color: theme.accent }]}>
            {formatSecondsAsMmSs(secondsUntilNextCheckpoint)}
          </Text>
        </View>

        <View
          style={[styles.clockDivider, { backgroundColor: theme.border }]}
        />

        <View style={styles.clockCell}>
          <Text style={[styles.clockLabel, { color: theme.textSecondary }]}>
            {t('timerDisplay.elapsedLabel')}
          </Text>
          <Text style={[styles.secondaryClock, { color: theme.text }]}>
            {formatSecondsAsMmSs(elapsedSec)}
            <Text
              style={[
                styles.secondaryClockTotal,
                { color: theme.textSecondary },
              ]}>
              {' '}
              / {formatSecondsAsMmSs(estimatedTotalTimeSec)}
            </Text>
          </Text>
        </View>
      </View>

      {/* プログレスバー */}
      <View
        style={[
          styles.progressTrack,
          { backgroundColor: theme.backgroundSelected },
        ]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.round(progressRatio * 100)}%`,
              backgroundColor:
                status === 'completed' ? theme.success : theme.accent,
            },
          ]}
        />
      </View>

      {/* 次ステップ予告 */}
      <View style={styles.nextPreviewRow}>
        {nextStep !== null ? (
          <Text style={[styles.nextPreviewText, { color: theme.textSecondary }]}>
            {t('timerDisplay.nextStepPreview', {
              step: nextStep.step,
              startTime: formatSecondsAsMmSs(nextStep.startSec),
              addG: nextStep.addWaterG,
              totalG: nextStep.targetTotalG,
            })}
          </Text>
        ) : (
          <Text style={[styles.nextPreviewText, { color: theme.textSecondary }]}>
            {t('timerDisplay.finalStepHint', {
              totalTime: formatSecondsAsMmSs(estimatedTotalTimeSec),
            })}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  statusBanner: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  heroBlock: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  stepCounter: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
    fontVariant: ['tabular-nums'],
  },
  weightBox: {
    alignItems: 'center',
    gap: 6,
  },
  weightCaption: {
    fontSize: 13,
    fontWeight: '600',
  },
  targetWeightValue: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  weightUnit: {
    fontSize: 28,
    fontWeight: '700',
  },
  addWaterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  addWaterPillText: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  roleNote: {
    fontSize: 13,
    textAlign: 'center',
  },
  clocksRow: {
    flexDirection: 'row',
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  clockCell: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  clockDivider: {
    width: 1,
    alignSelf: 'stretch',
  },
  clockLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  primaryClock: {
    fontSize: 34,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  secondaryClock: {
    fontSize: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  secondaryClockTotal: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  nextPreviewRow: {
    alignItems: 'center',
  },
  nextPreviewText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
