import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PourStepList } from '@/components/recipe/pour-step-list';
import { RecipeForm } from '@/components/recipe/recipe-form';
import { RecipeSummary } from '@/components/recipe/recipe-summary';
import {
  BottomTabInset,
  MaxContentWidth,
  MinTouchTarget,
  Spacing,
} from '@/constants/theme';
import { useBrewFeedback } from '@/hooks/use-brew-feedback';
import {
  buildDefaultRecipeTitle,
  useSavedRecipes,
} from '@/hooks/use-saved-recipes';
import { useTheme } from '@/hooks/use-theme';
import { useBrewSession } from '@/state/brew-session';

export default function RecipeBuilderScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { input, recipe, activeTitle, updateInput, resetInput } =
    useBrewSession();
  const { savePreset } = useSavedRecipes();
  const feedback = useBrewFeedback();

  const [presetTitle, setPresetTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSavePreset = () => {
    const saved = savePreset({
      title: presetTitle,
      input,
      recipe,
    });
    const notice = t('recipeBuilder.savedNotice', { title: saved.title });
    setPresetTitle('');
    setSavedNotice(notice);
    void feedback.onControlTap();
    setTimeout(() => {
      setSavedNotice((current) => (current === notice ? null : current));
    }, 2500);
  };

  const handleStartBrew = () => {
    void feedback.onControlTap();
    router.push('/brew');
  };

  const topPadding =
    Platform.OS === 'web' ? Spacing.six + Spacing.three : insets.top + Spacing.three;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: topPadding,
          paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
        },
      ]}>
      <View style={styles.inner}>
        {/* ヘッダー */}
        <View style={styles.headerRow}>
          <View style={styles.headerTitles}>
            <Text style={[styles.appTitle, { color: theme.text }]}>
              {t('app.name')}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {activeTitle
                ? t('recipeBuilder.subtitleLoaded', { title: activeTitle })
                : t('recipeBuilder.subtitleDefault')}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              resetInput();
              void feedback.onControlTap();
            }}
            style={[
              styles.resetChip,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
              },
            ]}>
            <Text style={[styles.resetChipText, { color: theme.textSecondary }]}>
              {t('recipeBuilder.resetToDefault')}
            </Text>
          </Pressable>
        </View>

        {/* 条件入力フォーム */}
        <RecipeForm input={input} onChange={updateInput} />

        {/* 算出結果サマリー */}
        <RecipeSummary recipe={recipe} />

        {/* メインCTA: 抽出ガイド・タイマーへ遷移 */}
        <Pressable
          accessibilityRole="button"
          onPress={handleStartBrew}
          style={({ pressed }) => [
            styles.brewCtaButton,
            {
              backgroundColor: theme.accent,
              opacity: pressed ? 0.88 : 1,
            },
          ]}>
          <Text style={[styles.brewCtaText, { color: theme.onAccent }]}>
            {t('recipeBuilder.openTimerCta')}
          </Text>
        </Pressable>

        {/* 注湯スケジュール一覧 */}
        <PourStepList steps={recipe.pouringSchedule} />

        {/* プリセット保存ボックス */}
        <View
          style={[
            styles.saveCard,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}>
          <Text style={[styles.saveTitle, { color: theme.text }]}>
            {t('recipeBuilder.saveCardTitle')}
          </Text>
          <View style={styles.saveInputRow}>
            <TextInput
              value={presetTitle}
              onChangeText={setPresetTitle}
              placeholder={buildDefaultRecipeTitle(input, recipe, t)}
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.textInput,
                {
                  color: theme.text,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              onPress={handleSavePreset}
              style={({ pressed }) => [
                styles.saveButton,
                {
                  backgroundColor: theme.backgroundSelected,
                  borderColor: theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <Text style={[styles.saveButtonText, { color: theme.text }]}>
                {t('common.save')}
              </Text>
            </Pressable>
          </View>
          {savedNotice !== null && (
            <Text style={[styles.savedNotice, { color: theme.success }]}>
              {savedNotice}
            </Text>
          )}
        </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerTitles: {
    flex: 1,
    gap: 2,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  resetChip: {
    minHeight: MinTouchTarget,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  brewCtaButton: {
    minHeight: 56,
    borderRadius: 16,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
  },
  brewCtaText: {
    fontSize: 17,
    fontWeight: '800',
  },
  saveCard: {
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  saveTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  saveInputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  textInput: {
    flex: 1,
    minHeight: MinTouchTarget,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  saveButton: {
    minHeight: MinTouchTarget,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  savedNotice: {
    fontSize: 13,
    fontWeight: '600',
  },
});
