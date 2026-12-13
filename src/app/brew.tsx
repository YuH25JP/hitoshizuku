import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PourStepList } from '@/components/recipe/pour-step-list';
import { TimerControls } from '@/components/timer/timer-controls';
import { TimerDisplay } from '@/components/timer/timer-display';
import { MaxContentWidth, MinTouchTarget, Spacing } from '@/constants/theme';
import { useBrewFeedback } from '@/hooks/use-brew-feedback';
import { useBrewTimer } from '@/hooks/use-brew-timer';
import { useKeepBrewAwake } from '@/hooks/use-keep-brew-awake';
import { useSavedRecipes } from '@/hooks/use-saved-recipes';
import { useTheme } from '@/hooks/use-theme';
import { useAppSettings } from '@/state/app-settings';
import { getBrewMethodLabel, getRoastLevelLabel } from '@/i18n/core-labels';
import { useBrewSession } from '@/state/brew-session';

export default function BrewTimerScreen() {
  const { recipe } = useBrewSession();
  const recipeKey = `${recipe.totalWaterG}-${recipe.coffeeDoseG}-${recipe.estimatedTotalTimeSec}-${recipe.pouringSchedule.length}`;
  return <BrewTimerContent key={recipeKey} />;
}

function BrewTimerContent() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { input, recipe, activeTitle } = useBrewSession();
  const { settings } = useAppSettings();
  const { recordBrewHistory } = useSavedRecipes();

  const hasAnyIndividualSetting =
    settings.timerHapticsEnabled || settings.timerSoundEnabled;
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => hasAnyIndividualSetting,
  );
  const [recordedHistoryId, setRecordedHistoryId] = useState<string | null>(
    null,
  );

  const effectiveHapticsEnabled =
    notificationsEnabled &&
    (hasAnyIndividualSetting ? settings.timerHapticsEnabled : true);
  const effectiveSoundEnabled =
    notificationsEnabled &&
    (hasAnyIndividualSetting ? settings.timerSoundEnabled : true);

  const feedback = useBrewFeedback({
    hapticsEnabled: effectiveHapticsEnabled,
    soundEnabled: effectiveSoundEnabled,
  });

  const handleComplete = useCallback(
    (actualDurationSec: number) => {
      const entry = recordBrewHistory({
        title: activeTitle,
        input,
        recipe,
        actualDurationSec,
      });
      setRecordedHistoryId(entry.id);
    },
    [activeTitle, input, recipe, recordBrewHistory],
  );

  const timer = useBrewTimer({
    steps: recipe.pouringSchedule,
    estimatedTotalTimeSec: recipe.estimatedTotalTimeSec,
    feedback,
    onComplete: handleComplete,
  });

  // タイマー稼働中のみ画面スリープを防止（一時停止・完了・アンマウント時は自動解除）
  useKeepBrewAwake(timer.isRunning);

  const handleReset = () => {
    setRecordedHistoryId(null);
    timer.reset();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: Spacing.three,
          paddingBottom: insets.bottom + Spacing.five,
        },
      ]}>
      <View style={styles.inner}>
        {/* 上部レシピ要約バー & 触覚通知トグル */}
        <View
          style={[
            styles.summaryBar,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}>
          <View style={styles.summaryInfo}>
            <Text style={[styles.summaryMethod, { color: theme.text }]}>
              {activeTitle ??
                t('brew.summaryMethodDefault', {
                  method: getBrewMethodLabel(t, input.brewMethod),
                  roast: getRoastLevelLabel(t, input.roastLevel),
                })}
            </Text>
            <Text
              selectable
              style={[styles.summaryNumbers, { color: theme.textSecondary }]}>
              {t('brew.summaryNumbers', {
                dose: recipe.coffeeDoseG.toFixed(1),
                water: recipe.totalWaterG,
                temp: recipe.waterTempC,
              })}
            </Text>
          </View>

          <View style={styles.notificationToggleBox}>
            <Text
              style={[styles.notificationLabel, { color: theme.textSecondary }]}>
              通知
            </Text>
          </View>
          
          <View style={styles.hapticToggleBox}>
            <Text style={[styles.hapticLabel, { color: theme.textSecondary }]}>
              {t('brew.hapticsLabel')}
            </Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{
                false: theme.backgroundSelected,
                true:
                  Platform.OS === 'android' ? theme.accentSoft : theme.accent,
              }}
              thumbColor={
                Platform.OS === 'android'
                  ? notificationsEnabled
                    ? theme.accent
                    : theme.textSecondary
                  : '#FFFFFF'
              }
              ios_backgroundColor={theme.backgroundSelected}
            />
          </View>
        </View>

        {/* 大型カウントダウン & 目標累計湯量ディスプレイ */}
        <TimerDisplay
          status={timer.status}
          totalSteps={recipe.pouringSchedule.length}
          currentStep={timer.currentStep}
          nextStep={timer.nextStep}
          elapsedSec={timer.elapsedSec}
          estimatedTotalTimeSec={recipe.estimatedTotalTimeSec}
          secondsUntilNextCheckpoint={timer.secondsUntilNextCheckpoint}
          isPouringWindow={timer.isPouringWindow}
          pourWindowRemainingSec={timer.pourWindowRemainingSec}
          progressRatio={timer.progressRatio}
        />

        {/* 片手操作向けコントロール群 */}
        <TimerControls
          status={timer.status}
          onToggle={timer.toggle}
          onReset={handleReset}
          onSkipNext={timer.skipToNextStep}
          onSkipPrevious={timer.skipToPreviousStep}
        />

        {/* 完了後の履歴誘導バナー */}
        {recordedHistoryId !== null && (
          <View
            style={[
              styles.completedCard,
              {
                backgroundColor: theme.accentSoft,
                borderColor: theme.accent,
              },
            ]}>
            <Text style={[styles.completedText, { color: theme.text }]}>
              {t('brew.completedMessage')}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                router.dismiss();
                router.navigate('/history');
              }}
              style={[
                styles.historyLinkButton,
                { backgroundColor: theme.accent },
              ]}>
              <Text
                style={[styles.historyLinkText, { color: theme.onAccent }]}>
                {t('brew.recordTasteCta')}
              </Text>
            </Pressable>
          </View>
        )}

        {/* 全ステップの進行確認リスト */}
        <PourStepList
          steps={recipe.pouringSchedule}
          activeStepNumber={
            timer.status === 'completed'
              ? recipe.pouringSchedule.length + 1
              : timer.currentStep?.step
          }
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    gap: Spacing.two,
  },
  summaryInfo: {
    flex: 1,
    gap: 2,
  },
  summaryMethod: {
    fontSize: 15,
    fontWeight: '700',
  },
  summaryNumbers: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  notificationToggleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  completedCard: {
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
    alignItems: 'center',
  },
  completedText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 19,
  },
  historyLinkButton: {
    minHeight: MinTouchTarget,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyLinkText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
