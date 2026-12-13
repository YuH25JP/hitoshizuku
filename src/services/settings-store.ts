import {
  isLanguagePreference,
  LANGUAGE_PREFERENCE_VALUES,
  resolveLanguage,
  type LanguagePreference,
  type SupportedLanguage,
} from '@/i18n/locale';
import { appStorage } from '@/services/storage';

export {
  LANGUAGE_PREFERENCE_VALUES,
  resolveLanguage,
  type LanguagePreference,
  type SupportedLanguage,
};

const APP_SETTINGS_KEY = 'hitoshizuku:app_settings:v1';

/**
 * テーマ表示モード
 * - system: 端末のシステム設定に追従
 * - light: 常にライトモード
 * - dark: 常にダークモード
 */
export type ThemePreference = 'system' | 'light' | 'dark';

export type ResolvedColorScheme = 'light' | 'dark';

export const THEME_PREFERENCE_VALUES = ['system', 'light', 'dark'] as const;

export function resolveColorScheme(
  preference: ThemePreference,
  systemScheme: 'light' | 'dark' | null | undefined,
): ResolvedColorScheme {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

/**
 * アプリ全体の設定スキーマ
 *
 * 今後の設定項目追加時の手順:
 * 1. この `AppSettings` インターフェースにキーと型を追加する
 * 2. `DEFAULT_APP_SETTINGS` にデフォルト値を追加する
 * 3. `normalizeAppSettings` にバリデーション・フォールバック処理を追加する
 * 4. 設定画面のセクション定義 (`SettingSectionConfig[]`) に対応する項目を追加する
 */
export interface AppSettings {
  themePreference: ThemePreference;
  timerHapticsEnabled: boolean;
  timerSoundEnabled: boolean;
  languagePreference: LanguagePreference;
}

export type AppSettingKey = keyof AppSettings;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  themePreference: 'system',
  timerHapticsEnabled: true,
  timerSoundEnabled: true,
  languagePreference: 'system',
};

function isThemePreference(value: unknown): value is ThemePreference {
  return (
    value === 'system' || value === 'light' || value === 'dark'
  );
}

/**
 * 永続化された任意のデータから安全な `AppSettings` を復元する。
 * 将来スキーマに新しいキーが追加された場合でも、既存ユーザーの保存データと
 * デフォルト値をマージして後方互換性を維持する。
 */
export function normalizeAppSettings(raw: unknown): AppSettings {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_APP_SETTINGS;
  }

  const record = raw as Record<string, unknown>;
  const themePreference = isThemePreference(record.themePreference)
    ? record.themePreference
    : DEFAULT_APP_SETTINGS.themePreference;
  const timerHapticsEnabled =
    typeof record.timerHapticsEnabled === 'boolean'
      ? record.timerHapticsEnabled
      : DEFAULT_APP_SETTINGS.timerHapticsEnabled;
  const timerSoundEnabled =
    typeof record.timerSoundEnabled === 'boolean'
      ? record.timerSoundEnabled
      : DEFAULT_APP_SETTINGS.timerSoundEnabled;

  if (
    themePreference === DEFAULT_APP_SETTINGS.themePreference &&
    timerHapticsEnabled === DEFAULT_APP_SETTINGS.timerHapticsEnabled &&
    timerSoundEnabled === DEFAULT_APP_SETTINGS.timerSoundEnabled
  const languagePreference = isLanguagePreference(record.languagePreference)
    ? record.languagePreference
    : DEFAULT_APP_SETTINGS.languagePreference;

  if (
    themePreference === DEFAULT_APP_SETTINGS.themePreference &&
    languagePreference === DEFAULT_APP_SETTINGS.languagePreference
  ) {
    return DEFAULT_APP_SETTINGS;
  }

  return {
    ...DEFAULT_APP_SETTINGS,
    themePreference,
    timerHapticsEnabled,
    timerSoundEnabled,
    languagePreference,
  };
}

let cachedRaw: unknown = undefined;
let cachedNormalized: AppSettings = DEFAULT_APP_SETTINGS;

/**
 * `useSyncExternalStore` 対応の永続化設定ストア
 */
export const settingsStore = {
  get(): AppSettings {
    const raw = appStorage.get<unknown>(APP_SETTINGS_KEY, DEFAULT_APP_SETTINGS);
    if (raw === cachedRaw) {
      return cachedNormalized;
    }
    cachedRaw = raw;
    cachedNormalized = normalizeAppSettings(raw);
    return cachedNormalized;
  },

  update(patch: Partial<AppSettings>): AppSettings {
    const next = normalizeAppSettings({
      ...this.get(),
      ...patch,
    });
    appStorage.set(APP_SETTINGS_KEY, next);
    cachedRaw = next;
    cachedNormalized = next;
    return next;
  },

  setValue<K extends AppSettingKey>(key: K, value: AppSettings[K]): AppSettings {
    return this.update({ [key]: value } as Pick<AppSettings, K>);
  },

  reset(): AppSettings {
    appStorage.set(APP_SETTINGS_KEY, DEFAULT_APP_SETTINGS);
    cachedRaw = DEFAULT_APP_SETTINGS;
    cachedNormalized = DEFAULT_APP_SETTINGS;
    return DEFAULT_APP_SETTINGS;
  },

  subscribe(listener: () => void): () => void {
    return appStorage.subscribe(APP_SETTINGS_KEY, listener);
  },
};
