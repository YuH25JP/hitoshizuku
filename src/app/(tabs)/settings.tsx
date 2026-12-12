import Constants from 'expo-constants';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  SettingSection,
  type SettingChoiceOption,
  type SettingSectionConfig,
} from '@/components/settings';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  DEFAULT_APP_SETTINGS,
  type ThemePreference,
} from '@/services/settings-store';
import { useAppSettings } from '@/state/app-settings';

const THEME_OPTIONS: readonly SettingChoiceOption<ThemePreference>[] = [
  { value: 'system', label: 'システム', description: '端末に合わせる' },
  { value: 'light', label: 'ライト', description: '明るい表示' },
  { value: 'dark', label: 'ダーク', description: '暗い表示' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { settings, resolvedColorScheme, setSetting, resetSettings } =
    useAppSettings();

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const isDefaultSettings =
    settings.themePreference === DEFAULT_APP_SETTINGS.themePreference &&
    settings.timerHapticsEnabled === DEFAULT_APP_SETTINGS.timerHapticsEnabled &&
    settings.timerSoundEnabled === DEFAULT_APP_SETTINGS.timerSoundEnabled;

  const sections: readonly SettingSectionConfig[] = [
    {
      id: 'appearance',
      title: '表示・外観',
      footer: `現在の適用テーマ: ${
        resolvedColorScheme === 'dark' ? 'ダークモード' : 'ライトモード'
      }`,
      items: [
        {
          id: 'theme-preference',
          kind: 'choice',
          title: 'テーマモード',
          description:
            'ライトモード・ダークモードの切り替え、または端末設定への追従を選べます。',
          value: settings.themePreference,
          options: THEME_OPTIONS,
          onChange: (value: ThemePreference) =>
            setSetting('themePreference', value),
        },
      ],
    },
    {
      id: 'timer-feedback',
      title: 'タイマー通知',
      footer:
        'サウンドは他のアプリで再生中の音楽を止めずに重ねて鳴ります。端末がマナーモードのときは無音になります。',
      items: [
        {
          id: 'timer-haptics',
          kind: 'toggle',
          title: '振動通知',
          description: '注湯の開始・切り替え・完了時にバイブレーションでお知らせします。',
          value: settings.timerHapticsEnabled,
          onChange: (value: boolean) => setSetting('timerHapticsEnabled', value),
        },
        {
          id: 'timer-sound',
          kind: 'toggle',
          title: 'サウンド通知',
          description: '注湯の開始・切り替え・完了時に軽いチャイム音でお知らせします。',
          value: settings.timerSoundEnabled,
          onChange: (value: boolean) => setSetting('timerSoundEnabled', value),
        },
      ],
    },
    {
      id: 'app-info',
      title: 'アプリについて',
      items: [
        {
          id: 'app-name',
          kind: 'info',
          title: 'アプリ名',
          value: 'ひとしずく',
        },
        {
          id: 'app-version',
          kind: 'info',
          title: 'バージョン',
          value: `v${appVersion}`,
        },
        {
          id: 'reset-settings',
          kind: 'action',
          title: '設定を初期値に戻す',
          description: 'すべてのアプリ設定をデフォルト状態にリセットします。',
          actionLabel: 'リセット',
          destructive: true,
          disabled: isDefaultSettings,
          onPress: resetSettings,
        },
      ],
    },
  ];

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
        <View style={styles.headerBlock}>
          <Text style={[styles.title, { color: theme.text }]}>設定</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            表示やアプリの動作をカスタマイズできます
          </Text>
        </View>

        {sections.map((section) => (
          <SettingSection key={section.id} section={section} />
        ))}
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
    gap: Spacing.four,
  },
  headerBlock: {
    gap: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
});
