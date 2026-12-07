import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1F1712',
    background: '#FAF7F2',
    backgroundElement: '#EFE9E0',
    backgroundSelected: '#E2D7C8',
    textSecondary: '#6B5C4F',
    accent: '#9A5B25',
    accentSoft: '#F3E3D0',
    onAccent: '#FFFFFF',
    border: '#DFD4C6',
    success: '#2E7D4F',
    danger: '#C23B2B',
  },
  dark: {
    text: '#F5EFE8',
    background: '#14110F',
    backgroundElement: '#211C18',
    backgroundSelected: '#312923',
    textSecondary: '#B5A698',
    accent: '#D48A46',
    accentSoft: '#35271B',
    onAccent: '#14110F',
    border: '#362D26',
    success: '#4CAF75',
    danger: '#E56455',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
export const MinTouchTarget = 44;
