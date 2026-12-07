import { router } from 'expo-router';
import { useState } from 'react';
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
import { useBrewSession } from '@/state/brew-session';

type SectionTab = 'presets' | 'history';

const FEEDBACK_OPTIONS: { value: TasteFeedback; label: string }[] = [
  { value: 'too_sour', label: '酸っぱい' },
  { value: 'too_weak', label: '薄い' },
  { value: 'balanced', label: 'ちょうど良い' },
  { value: 'too_strong', label: '濃い' },
  { value: 'too_bitter', label: '苦い' },
];

function formatIsoDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd} ${hh}:${min}`;
}

export default function HistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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
    router.navigate('/(tabs)/index');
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
    replaceInput(tunedInput, `${entry.title}（味補正）`);
    void feedbackHaptics.onControlTap();
    router.navigate('/(tabs)/index');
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
        <Text style={[styles.title, { color: theme.text }]}>保存・抽出履歴</Text>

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
              保存レシピ（{presets.length}）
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
              抽出履歴（{history.length}）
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
                  保存されたレシピはまだありません
                </Text>
                <Text
                  style={[styles.emptySub, { color: theme.textSecondary }]}>
                  「レシピ作成」画面の下部からお気に入りの抽出条件を保存できます。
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
                      {formatIsoDate(preset.createdAt)}
                    </Text>
                  </View>

                  <Text
                    selectable
                    style={[styles.itemSpecs, { color: theme.textSecondary }]}>
                    粉 {preset.recipe.coffeeDoseG.toFixed(1)}g / 湯{' '}
                    {preset.recipe.totalWaterG}g / {preset.recipe.waterTempC}℃ /{' '}
                    {preset.recipe.pouringSchedule.length}投（
                    {formatSecondsAsMmSs(preset.recipe.estimatedTotalTimeSec)}）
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
                        すぐ抽出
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
                        条件を開く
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
                        削除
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
                  抽出履歴はまだありません
                </Text>
                <Text
                  style={[styles.emptySub, { color: theme.textSecondary }]}>
                  抽出タイマーでコーヒーを淹れると自動的に履歴へ記録できます。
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
                      {formatIsoDate(entry.brewedAt)}
                    </Text>
                  </View>

                  <Text
                    selectable
                    style={[styles.itemSpecs, { color: theme.textSecondary }]}>
                    粉 {entry.recipe.coffeeDoseG.toFixed(1)}g / 湯{' '}
                    {entry.recipe.totalWaterG}g / {entry.recipe.waterTempC}℃ / 実時間{' '}
                    {formatSecondsAsMmSs(entry.actualDurationSec)}
                  </Text>

                  {/* 味の感想メモ（SPEC.md §5.2 連動） */}
                  <View style={styles.feedbackSection}>
                    <Text
                      style={[
                        styles.feedbackLabel,
                        { color: theme.textSecondary },
                      ]}>
                      味のフィードバック:
                    </Text>
                    <View style={styles.feedbackChips}>
                      {FEEDBACK_OPTIONS.map((opt) => {
                        const selected = entry.feedback === opt.value;
                        return (
                          <Pressable
                            key={opt.value}
                            accessibilityRole="button"
                            onPress={() =>
                              updateHistoryFeedback(entry.id, opt.value)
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
                              {opt.label}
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
                          味を補正して開く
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
                          もう一度淹れる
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
                        条件を開く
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
                        削除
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
