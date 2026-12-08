import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

import { useResolvedColorScheme } from '@/state/app-settings';

const emptySubscribe = () => () => {};

/**
 * Web 静的レンダリング対応：ハイドレーション後にユーザー設定またはシステム設定を反映する
 */
export function useColorScheme(): 'light' | 'dark' {
  const hasHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const overridden = useResolvedColorScheme();
  const systemScheme = useRNColorScheme();

  if (!hasHydrated) {
    return 'light';
  }

  if (overridden !== null) {
    return overridden;
  }

  return systemScheme === 'dark' ? 'dark' : 'light';
}
