import * as SystemUI from 'expo-system-ui';
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import {
  Appearance,
  Platform,
  useColorScheme as useRNColorScheme,
} from 'react-native';

import { Colors } from '@/constants/theme';
import {
  DEFAULT_APP_SETTINGS,
  resolveColorScheme,
  settingsStore,
  type AppSettingKey,
  type AppSettings,
  type ResolvedColorScheme,
} from '@/services/settings-store';

export { resolveColorScheme, type ResolvedColorScheme };

export interface AppSettingsContextValue {
  settings: AppSettings;
  resolvedColorScheme: ResolvedColorScheme;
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
      setSetting,
      updateSettings,
      resetSettings,
    }),
    [resolvedColorScheme, resetSettings, setSetting, settings, updateSettings],
  );

  return <AppSettingsContext value={value}>{children}</AppSettingsContext>;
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
