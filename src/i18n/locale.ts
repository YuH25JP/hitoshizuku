import * as Localization from 'expo-localization';
import { Platform } from 'react-native';

export type SupportedLanguage = 'ja' | 'en';
export type LanguagePreference = 'system' | SupportedLanguage;

export const LANGUAGE_PREFERENCE_VALUES = ['system', 'ja', 'en'] as const;

export function isLanguagePreference(value: unknown): value is LanguagePreference {
  return value === 'system' || value === 'ja' || value === 'en';
}

/**
 * 言語コード文字列から対応言語へ正規化する。
 * 日本語 ('ja') のみ 'ja'、それ以外のすべてのロケールは 'en' にフォールバックする。
 */
export function resolveDeviceLanguageCode(
  languageCode: string | null | undefined,
): SupportedLanguage {
  if (!languageCode) {
    return 'en';
  }
  return languageCode.toLowerCase() === 'ja' ? 'ja' : 'en';
}

/**
 * 実行環境のデバイス言語を取得する。
 * Web 環境はブラウザロケール追従を行わず、'en' をデフォルトとする。
 */
export function getDeviceLanguage(): SupportedLanguage {
  if (Platform.OS === 'web') {
    return 'en';
  }
  try {
    const locales = Localization.getLocales();
    return resolveDeviceLanguageCode(locales[0]?.languageCode);
  } catch {
    return 'en';
  }
}

/**
 * ユーザーの言語設定とデバイス言語から、アプリに適用する言語を解決する。
 */
export function resolveLanguage(
  preference: LanguagePreference,
  deviceLanguage: SupportedLanguage = getDeviceLanguage(),
): SupportedLanguage {
  if (preference === 'ja' || preference === 'en') {
    return preference;
  }
  return deviceLanguage;
}

/**
 * ISO 8601 日時文字列を適用言語に応じたフォーマットで整形する。
 */
export function formatLocalizedDateTime(
  iso: string,
  language: SupportedLanguage,
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  try {
    if (language === 'ja') {
      return new Intl.DateTimeFormat('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date);
    }

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  } catch {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${yyyy}/${mm}/${dd} ${hh}:${min}`;
  }
}
