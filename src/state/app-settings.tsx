import * as SystemUI from 'expo-system-ui';
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { I18nextProvider } from 'react-i18next';
import {
  Appearance,
  Platform,
  useColorScheme as useRNColorScheme,
} from 'react-native';

import { Colors } from '@/constants/theme';
import i18n from '@/i18n';
import { getDeviceLanguage } from '@/i18n/locale';
import {
  DEFAULT_APP_SETTINGS,
  resolveColorScheme,
  resolveLanguage,
  settingsStore,
  type AppSettingKey,
  type AppSettings,
  type ResolvedColorScheme,
  type SupportedLanguage,
} from '@/services/settings-store';

export {
  resolveColorScheme,
  resolveLanguage,
  type ResolvedColorScheme,
  type SupportedLanguage,
};

export interface AppSettingsContextValue {
  settings: AppSettings;
  resolvedColorScheme: ResolvedColorScheme;
  resolvedLanguage: SupportedLanguage;
  setSetting: <K extends AppSettingKey>(key: K, value: AppSettings[K]) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

const subscribeSettings = (listener: () => void) =>
  settingsStore.subscribe(listener);
const getSettingsSnapshot = () => settingsStore.get();
const getServerSettingsSnapshot = () => DEFAULT_APP_SETTINGS;

export function AppSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );
  const systemScheme = useRNColorScheme();

  const resolvedColorScheme = resolveColorScheme(
    settings.themePreference,
    systemScheme,
  );
  const resolvedLanguage = resolveLanguage(
    settings.languagePreference,
    getDeviceLanguage(),
  );

  // 言語設定の変更を i18next に即時反映させる
  useEffect(() => {
    if (i18n.language !== resolvedLanguage) {
      void i18n.changeLanguage(resolvedLanguage);
    }
  }, [resolvedLanguage]);

  // ネイティブ環境では Appearance とルート背景色も設定と同期させる
  useEffect(() => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      try {
        Appearance.setColorScheme(
          settings.themePreference === 'system'
            ? 'auto'
            : settings.themePreference,
        );
      } catch {
        // 未対応環境ではフォールバック（React 側の解決値で動作する）
      }

      const background = Colors[resolvedColorScheme].background;
      void SystemUI.setBackgroundColorAsync(background).catch(() => {
        // ignore
      });
    }
  }, [resolvedColorScheme, settings.themePreference]);

  const setSetting = useCallback(
    <K extends AppSettingKey>(key: K, value: AppSettings[K]) => {
      settingsStore.setValue(key, value);
    },
    [],
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    settingsStore.update(patch);
  }, []);

  const resetSettings = useCallback(() => {
    settingsStore.reset();
  }, []);

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      settings,
      resolvedColorScheme,
      resolvedLanguage,
      setSetting,
      updateSettings,
      resetSettings,
    }),
    [
      resolvedColorScheme,
      resolvedLanguage,
      resetSettings,
      setSetting,
      settings,
      updateSettings,
    ],
  );

  return (
    <I18nextProvider i18n={i18n}>
      <AppSettingsContext value={value}>{children}</AppSettingsContext>
    </I18nextProvider>
  );
}

/**
 * アプリ設定全体と更新アクションを取得するフック
 */
export function useAppSettings(): AppSettingsContextValue {
  const ctx = React.use(AppSettingsContext);
  if (ctx === null) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return ctx;
}

/**
 * コンテキスト外（テストや独立コンポーネント等）でも安全に解決済みカラースキームを取得するフック
 */
export function useResolvedColorScheme(): ResolvedColorScheme | null {
  const ctx = React.use(AppSettingsContext);
  return ctx ? ctx.resolvedColorScheme : null;
}

/**
 * 解決済みの表示言語を取得するフック
 */
export function useResolvedLanguage(): SupportedLanguage {
  const ctx = React.use(AppSettingsContext);
  return ctx ? ctx.resolvedLanguage : getDeviceLanguage();
}

/**
 * 特定の設定項目だけを読み書きするショートカットフック
 */
export function useSetting<K extends AppSettingKey>(
  key: K,
): readonly [AppSettings[K], (value: AppSettings[K]) => void] {
  const { settings, setSetting } = useAppSettings();
  const value = settings[key];
  const update = useCallback(
    (nextValue: AppSettings[K]) => {
      setSetting(key, nextValue);
    },
    [key, setSetting],
  );
  return [value, update] as const;
}
