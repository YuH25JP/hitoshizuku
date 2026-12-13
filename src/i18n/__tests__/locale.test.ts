import { describe, expect, it } from '@jest/globals';

import {
  formatLocalizedDateTime,
  resolveDeviceLanguageCode,
  resolveLanguage,
} from '@/i18n/locale';
import { en } from '@/i18n/locales/en';
import { ja } from '@/i18n/locales/ja';

function collectLeafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null) {
      keys.push(...collectLeafKeys(value as Record<string, unknown>, nextKey));
    } else {
      keys.push(nextKey);
    }
  }
  return keys.sort();
}

describe('i18n locale utilities', () => {
  it('maps Japanese language codes to ja and all other locales to en', () => {
    expect(resolveDeviceLanguageCode('ja')).toBe('ja');
    expect(resolveDeviceLanguageCode('JA')).toBe('ja');
    expect(resolveDeviceLanguageCode('en')).toBe('en');
    expect(resolveDeviceLanguageCode('fr')).toBe('en');
    expect(resolveDeviceLanguageCode('ko')).toBe('en');
    expect(resolveDeviceLanguageCode(null)).toBe('en');
    expect(resolveDeviceLanguageCode(undefined)).toBe('en');
  });

  it('resolves language preference with explicit overrides', () => {
    expect(resolveLanguage('system', 'ja')).toBe('ja');
    expect(resolveLanguage('system', 'en')).toBe('en');
    expect(resolveLanguage('en', 'ja')).toBe('en');
    expect(resolveLanguage('ja', 'en')).toBe('ja');
  });

  it('formats ISO timestamps according to the active language', () => {
    const iso = '2026-12-12T01:56:00.000Z';
    const jaFormatted = formatLocalizedDateTime(iso, 'ja');
    const enFormatted = formatLocalizedDateTime(iso, 'en');

    expect(jaFormatted).toContain('2026');
    expect(enFormatted).toContain('2026');
    expect(jaFormatted).not.toBe(enFormatted);
    expect(formatLocalizedDateTime('not-a-date', 'ja')).toBe('not-a-date');
  });

  it('keeps ja and en translation keys completely in sync', () => {
    const jaKeys = collectLeafKeys(ja);
    const enKeys = collectLeafKeys(en);
    expect(enKeys).toEqual(jaKeys);
  });
});
