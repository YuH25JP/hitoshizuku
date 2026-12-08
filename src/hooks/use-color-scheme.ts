import { useColorScheme as useRNColorScheme } from 'react-native';

import { useResolvedColorScheme } from '@/state/app-settings';

/**
 * ユーザー設定（システム / ライト / ダーク）を反映した現在のカラースキームを返す
 */
export function useColorScheme(): 'light' | 'dark' {
  const overridden = useResolvedColorScheme();
  const systemScheme = useRNColorScheme();

  if (overridden !== null) {
    return overridden;
  }

  return systemScheme === 'dark' ? 'dark' : 'light';
}
