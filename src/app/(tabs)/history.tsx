import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomTabInset,
  MaxContentWidth,
  MinTouchTarget,
  Spacing,
} from '@/constants/theme';
import {
  applyTasteFeedback,
  formatSecondsAsMmSs,
  type TasteFeedback,
} from '@/core';
import { useBrewFeedback } from '@/hooks/use-brew-feedback';
import {
  useSavedRecipes,
  type BrewHistoryEntry,
  type SavedPreset,
} from '@/hooks/use-saved-recipes';
import { useTheme } from '@/hooks/use-theme';
import { formatLocalizedDateTime } from '@/i18n/locale';
import { useResolvedLanguage } from '@/state/app-settings';
import { useBrewSession } from '@/state/brew-session';

type SectionTab = 'presets' | 'history';

const FEEDBACK_VALUES: readonly TasteFeedback[] = [
  'too_sour',
  'too_weak',
  'balanced',
  'too_strong',
  'too_bitter',
];

export default function HistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const language = useResolvedLanguage();
  const {
    presets,
    history,
    deletePreset,
    deleteHistoryEntry,
    updateHistoryFeedback,
  } = useSavedRecipes();
  const { replaceInput } = useBrewSession();
  const feedbackHaptics = useBrewFeedback();

  const [activeTab, setActiveTab] = useState<SectionTab>('presets');

  const handleLoadAndEdit = (item: SavedPreset | BrewHistoryEntry) => {
    replaceInput(item.input, item.title);
    void feedbackHaptics.onControlTap();
    router.navigate('/');
  };

  const handleLoadAndBrew = (item: SavedPreset | BrewHistoryEntry) => {
    replaceInput(item.input, item.title);
    void feedbackHaptics.onControlTap();
    router.push('/brew');
  };

  const handleApplyFeedbackToBuilder = (entry: BrewHistoryEntry) => {
    if (!entry.feedback) {
      return;
    }
    const tunedInput = applyTasteFeedback(entry.input, entry.feedback);
    replaceInput(
      tunedInput,
      t('history.tunedTitleSuffix', { title: entry.title }),
    );
    void feedbackHaptics.onControlTap();
    router.navigate('/');
  };

  const topPadding =
    Platform.OS === 'web'
      ? Spacing.six + Spacing.three
      : insets.top + Spacing.three;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: topPadding,
          paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
        },
      ]}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t('history.title')}
        </Text>

        {/* セクション切替タブ */}
        <View style={styles.segmentRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'presets' }}
            onPress={() => setActiveTab('presets')}
            style={[
              styles.segmentButton,
              {
                backgroundColor:
                  activeTab === 'presets'
                    ? theme.accent
                    : theme.backgroundElement,
                borderColor:
                  activeTab === 'presets' ? theme.accent : theme.border,
              },
            ]}>
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeTab === 'presets' ? theme.onAccent : theme.text,
                },
              ]}>
              {t('history.presetsTab', { count: presets.length })}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === 'history' }}
            onPress={() => setActiveTab('history')}
            style={[
              styles.segmentButton,
              {
                backgroundColor:
                  activeTab === 'history'
                    ? theme.accent
                    : theme.backgroundElement,
                borderColor:
                  activeTab === 'history' ? theme.accent : theme.border,
              },
            ]}>
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeTab === 'history' ? theme.onAccent : theme.text,
                },
              ]}>
              {t('history.historyTab', { count: history.length })}
            </Text>
          </Pressable>
        </View>

        {/* 保存プリセット一覧 */}
        {activeTab === 'presets' && (
          <View style={styles.list}>
            {presets.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  {t('history.emptyPresetsTitle')}
                </Text>
                <Text
                  style={[styles.emptySub, { color: theme.textSecondary }]}>
                  {t('history.emptyPresetsSub')}
                </Text>
              </View>
            ) : (
              presets.map((preset) => (
                <View
                  key={preset.id}
                  style={[
                    styles.itemCard,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                    },
                  ]}>
                  <View style={styles.itemHeader}>
                    <Text style={[styles.itemTitle, { color: theme.text }]}>
                      {preset.title}
                    </Text>
                    <Text
                      style={[styles.itemDate, { color: theme.textSecondary }]}>
                      {formatLocalizedDateTime(preset.createdAt, language)}
                    </Text>
                  </View>

                  <Text
                    selectable
                    style={[styles.itemSpecs, { color: theme.textSecondary }]}>
                    {t('history.presetSpecs', {
                      dose: preset.recipe.coffeeDoseG.toFixed(1),
                      water: preset.recipe.totalWaterG,
                      temp: preset.recipe.waterTempC,
                      steps: preset.recipe.pouringSchedule.length,
                      time: formatSecondsAsMmSs(
                        preset.recipe.estimatedTotalTimeSec,
                      ),
                    })}
                  </Text>

                  <View style={styles.actionsRow}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleLoadAndBrew(preset)}
                      style={[
                        styles.actionPrimary,
                        { backgroundColor: theme.accent },
                      ]}>
                      <Text
                        style={[
                          styles.actionPrimaryText,
                          { color: theme.onAccent },
                        ]}>
                        {t('history.brewNow')}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleLoadAndEdit(preset)}
                      style={[
                        styles.actionSecondary,
                        {
                          backgroundColor: theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.actionSecondaryText,
                          { color: theme.text },
                        ]}>
                        {t('history.openRecipe')}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => deletePreset(preset.id)}
                      style={[
                        styles.actionDelete,
                        {
                          backgroundColor: theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.actionDeleteText,
                          { color: theme.danger },
                        ]}>
                        {t('common.delete')}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* 抽出履歴一覧 */}
        {activeTab === 'history' && (
          <View style={styles.list}>
            {history.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  {t('history.emptyHistoryTitle')}
                </Text>
                <Text
                  style={[styles.emptySub, { color: theme.textSecondary }]}>
                  {t('history.emptyHistorySub')}
                </Text>
              </View>
            ) : (
              history.map((entry) => (
                <View
                  key={entry.id}
                  style={[
                    styles.itemCard,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                    },
                  ]}>
                  <View style={styles.itemHeader}>
                    <Text style={[styles.itemTitle, { color: theme.text }]}>
                      {entry.title}
                    </Text>
                    <Text
                      style={[styles.itemDate, { color: theme.textSecondary }]}>
                      {formatLocalizedDateTime(entry.brewedAt, language)}
                    </Text>
                  </View>

                  <Text
                    selectable
                    style={[styles.itemSpecs, { color: theme.textSecondary }]}>
                    {t('history.historySpecs', {
                      dose: entry.recipe.coffeeDoseG.toFixed(1),
                      water: entry.recipe.totalWaterG,
                      temp: entry.recipe.waterTempC,
                      time: formatSecondsAsMmSs(entry.actualDurationSec),
                    })}
                  </Text>

                  {/* 味の感想メモ（SPEC.md §5.2 連動） */}
                  <View style={styles.feedbackSection}>
                    <Text
                      style={[
                        styles.feedbackLabel,
                        { color: theme.textSecondary },
                      ]}>
                      {t('history.feedbackLabel')}
                    </Text>
                    <View style={styles.feedbackChips}>
                      {FEEDBACK_VALUES.map((feedbackValue) => {
                        const selected = entry.feedback === feedbackValue;
                        return (
                          <Pressable
                            key={feedbackValue}
                            accessibilityRole="button"
                            onPress={() =>
                              updateHistoryFeedback(entry.id, feedbackValue)
                            }
                            style={[
                              styles.feedbackChip,
                              {
                                backgroundColor: selected
                                  ? theme.accentSoft
                                  : theme.background,
                                borderColor: selected
                                  ? theme.accent
                                  : theme.border,
                              },
                            ]}>
                            <Text
                              style={[
                                styles.feedbackChipText,
                                {
                                  color: selected ? theme.accent : theme.text,
                                },
                              ]}>
                              {t(`history.feedback.${feedbackValue}`)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  <View style={styles.actionsRow}>
                    {entry.feedback !== undefined &&
                    entry.feedback !== 'balanced' ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => handleApplyFeedbackToBuilder(entry)}
                        style={[
                          styles.actionPrimary,
                          { backgroundColor: theme.accent },
                        ]}>
                        <Text
                          style={[
                            styles.actionPrimaryText,
                            { color: theme.onAccent },
                          ]}>
                          {t('history.applyFeedbackAndOpen')}
                        </Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => handleLoadAndBrew(entry)}
                        style={[
                          styles.actionPrimary,
                          { backgroundColor: theme.accent },
                        ]}>
                        <Text
                          style={[
                            styles.actionPrimaryText,
                            { color: theme.onAccent },
                          ]}>
                          {t('history.brewAgain')}
                        </Text>
                      </Pressable>
                    )}

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleLoadAndEdit(entry)}
                      style={[
                        styles.actionSecondary,
                        {
                          backgroundColor: theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.actionSecondaryText,
                          { color: theme.text },
                        ]}>
                        {t('history.openRecipe')}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => deleteHistoryEntry(entry.id)}
                      style={[
                        styles.actionDelete,
                        {
                          backgroundColor: theme.background,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.actionDeleteText,
                          { color: theme.danger },
                        ]}>
                        {t('common.delete')}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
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
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  segmentButton: {
    flex: 1,
    minHeight: MinTouchTarget,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  list: {
    gap: Spacing.three,
  },
  emptyBox: {
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  itemCard: {
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  itemDate: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  itemSpecs: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  feedbackSection: {
    gap: 6,
    paddingTop: 4,
  },
  feedbackLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  feedbackChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  feedbackChip: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingTop: 4,
  },
  actionPrimary: {
    flex: 1.3,
    minHeight: MinTouchTarget,
    borderRadius: 12,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  actionPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionSecondary: {
    flex: 1,
    minHeight: MinTouchTarget,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  actionSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionDelete: {
    minHeight: MinTouchTarget,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionDeleteText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
