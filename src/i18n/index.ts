import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getDeviceLanguage, resolveLanguage } from '@/i18n/locale';
import { en } from '@/i18n/locales/en';
import { ja } from '@/i18n/locales/ja';
import { settingsStore } from '@/services/settings-store';

export const resources = {
  ja: { translation: ja },
  en: { translation: en },
} as const;

const initialLanguage = resolveLanguage(
  settingsStore.get().languagePreference,
  getDeviceLanguage(),
);

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
