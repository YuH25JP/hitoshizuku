import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import {
  DEFAULT_APP_SETTINGS,
  normalizeAppSettings,
  resolveColorScheme,
  resolveLanguage,
  settingsStore,
} from '@/services/settings-store';

describe('settings-store', () => {
  beforeEach(() => {
    settingsStore.reset();
  });

  it('returns default settings initially', () => {
    expect(settingsStore.get()).toEqual(DEFAULT_APP_SETTINGS);
  });

  it('persists theme preference updates and notifies subscribers', () => {
    const listener = jest.fn();
    const unsubscribe = settingsStore.subscribe(listener);

    settingsStore.setValue('themePreference', 'dark');
    expect(settingsStore.get().themePreference).toBe('dark');
    expect(listener).toHaveBeenCalledTimes(1);

    settingsStore.setValue('themePreference', 'light');
    expect(settingsStore.get().themePreference).toBe('light');
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    settingsStore.setValue('themePreference', 'system');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('maintains reference stability when reading unchanged snapshots', () => {
    settingsStore.setValue('themePreference', 'dark');
    const first = settingsStore.get();
    const second = settingsStore.get();
    expect(first).toBe(second);
  });

  it('normalizes invalid or partial persisted data safely', () => {
    expect(normalizeAppSettings(null)).toEqual(DEFAULT_APP_SETTINGS);
    expect(normalizeAppSettings('invalid')).toEqual(DEFAULT_APP_SETTINGS);
    expect(normalizeAppSettings({ themePreference: 'unknown' })).toEqual(
      DEFAULT_APP_SETTINGS,
    );
    expect(normalizeAppSettings({ themePreference: 'dark', extra: 123 })).toEqual({
      themePreference: 'dark',
      timerHapticsEnabled: true,
      timerSoundEnabled: true,
      languagePreference: 'system',
    });
    expect(
      normalizeAppSettings({
        timerHapticsEnabled: false,
        timerSoundEnabled: 'yes',
      }),
    ).toEqual({
      themePreference: 'system',
      timerHapticsEnabled: false,
      timerSoundEnabled: true,
      languagePreference: 'system',
    });
    expect(
      normalizeAppSettings({ languagePreference: 'ja', extra: 123 }),
    ).toEqual({
      themePreference: 'system',
      timerHapticsEnabled: true,
      timerSoundEnabled: true,
      languagePreference: 'ja',
    });
    expect(normalizeAppSettings({ languagePreference: 'fr' })).toEqual(
      DEFAULT_APP_SETTINGS,
    );
  });

  it('persists timer feedback toggle updates independently', () => {
    settingsStore.setValue('timerSoundEnabled', false);
    expect(settingsStore.get()).toEqual({
      themePreference: 'system',
      timerHapticsEnabled: true,
      timerSoundEnabled: false,
      languagePreference: 'system',
    });

    settingsStore.setValue('timerHapticsEnabled', false);
    expect(settingsStore.get()).toEqual({
      themePreference: 'system',
      timerHapticsEnabled: false,
      timerSoundEnabled: false,
      languagePreference: 'system',
    });
  });

  it('persists language preference updates and resets back to defaults', () => {
    settingsStore.setValue('languagePreference', 'en');
    expect(settingsStore.get().languagePreference).toBe('en');

    settingsStore.update({
      themePreference: 'dark',
      timerHapticsEnabled: false,
      timerSoundEnabled: false,
      languagePreference: 'ja',
    });
    expect(settingsStore.get()).toEqual({
      themePreference: 'dark',
      timerHapticsEnabled: false,
      timerSoundEnabled: false,
      languagePreference: 'ja',
    });

    settingsStore.reset();
    expect(settingsStore.get()).toEqual(DEFAULT_APP_SETTINGS);
  });
});

describe('resolveLanguage', () => {
  it('follows device language when preference is system', () => {
    expect(resolveLanguage('system', 'ja')).toBe('ja');
    expect(resolveLanguage('system', 'en')).toBe('en');
  });

  it('overrides device language when ja or en is explicitly chosen', () => {
    expect(resolveLanguage('ja', 'en')).toBe('ja');
    expect(resolveLanguage('en', 'ja')).toBe('en');
  });
});

describe('resolveColorScheme', () => {
  it('follows system color scheme when preference is system', () => {
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
    expect(resolveColorScheme('system', null)).toBe('light');
    expect(resolveColorScheme('system', undefined)).toBe('light');
  });

  it('overrides system color scheme when light or dark is explicitly chosen', () => {
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
    expect(resolveColorScheme('light', 'dark')).toBe('light');
  });
});
