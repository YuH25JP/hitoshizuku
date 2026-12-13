import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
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
  type LanguagePreference,
  type ThemePreference,
} from '@/services/settings-store';
import { useAppSettings } from '@/state/app-settings';

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
    settings,
    resolvedColorScheme,
    resolvedLanguage,
    setSetting,
    resetSettings,
  } = useAppSettings();

  const themeOptions: readonly SettingChoiceOption<ThemePreference>[] = [
    {
      value: 'system',
      label: t('settings.theme.options.system.label'),
      description: t('settings.theme.options.system.description'),
    },
    {
      value: 'light',
      label: t('settings.theme.options.light.label'),
      description: t('settings.theme.options.light.description'),
    },
    {
      value: 'dark',
      label: t('settings.theme.options.dark.label'),
      description: t('settings.theme.options.dark.description'),
    },
  ];

  const languageOptions: readonly SettingChoiceOption<LanguagePreference>[] = [
    {
      value: 'system',
      label: t('settings.language.options.system.label'),
      description: t('settings.language.options.system.description'),
    },
    {
      value: 'ja',
      label: t('settings.language.options.ja.label'),
      description: t('settings.language.options.ja.description'),
    },
    {
      value: 'en',
      label: t('settings.language.options.en.label'),
      description: t('settings.language.options.en.description'),
    },
  ];

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const isDefaultSettings =
    settings.themePreference === DEFAULT_APP_SETTINGS.themePreference &&
    settings.timerHapticsEnabled === DEFAULT_APP_SETTINGS.timerHapticsEnabled &&
    settings.timerSoundEnabled === DEFAULT_APP_SETTINGS.timerSoundEnabled &&
    settings.languagePreference === DEFAULT_APP_SETTINGS.languagePreference;

  const sections: readonly SettingSectionConfig[] = [
    {
      id: 'appearance',
      title: t('settings.sections.appearance.title'),
      footer: t('settings.sections.appearance.footer', {
        theme: t(`settings.theme.resolved.${resolvedColorScheme}`),
        language: t(`settings.language.resolved.${resolvedLanguage}`),
      }),
      items: [
        {
          id: 'theme-preference',
          kind: 'choice',
          title: t('settings.theme.title'),
          description: t('settings.theme.description'),
          value: settings.themePreference,
          options: themeOptions,
          onChange: (value: ThemePreference) =>
            setSetting('themePreference', value),
        },
        {
          id: 'language-preference',
          kind: 'choice',
          title: t('settings.language.title'),
          description: t('settings.language.description'),
          value: settings.languagePreference,
          options: languageOptions,
          onChange: (value: LanguagePreference) =>
            setSetting('languagePreference', value),
        },
      ],
    },
    {
      id: 'timer-feedback',
      title: t('settings.sections.timerNotifications.title'),
      footer: t('settings.sections.timerNotifications.footer'),
      items: [
        {
          id: 'timer-haptics',
          kind: 'toggle',
          title: t('settings.timerHaptics.title'),
          description: t('settings.timerHaptics.description'),
          value: settings.timerHapticsEnabled,
          onChange: (value: boolean) => setSetting('timerHapticsEnabled', value),
        },
        {
          id: 'timer-sound',
          kind: 'toggle',
          title: t('settings.timerSound.title'),
          description: t('settings.timerSound.description'),
          value: settings.timerSoundEnabled,
          onChange: (value: boolean) => setSetting('timerSoundEnabled', value),
        },
      ],
    },
    {
      id: 'app-info',
      title: t('settings.sections.appInfo.title'),
      items: [
        {
          id: 'app-name',
          kind: 'info',
          title: t('settings.appName'),
          value: t('app.name'),
        },
        {
          id: 'app-version',
          kind: 'info',
          title: t('settings.version'),
          value: `v${appVersion}`,
        },
        {
          id: 'reset-settings',
          kind: 'action',
          title: t('settings.resetSettings.title'),
          description: t('settings.resetSettings.description'),
          actionLabel: t('settings.resetSettings.actionLabel'),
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
          <Text style={[styles.title, { color: theme.text }]}>
            {t('settings.title')}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {t('settings.subtitle')}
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
