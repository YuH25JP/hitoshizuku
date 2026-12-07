import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

export const BREW_KEEP_AWAKE_TAG = 'hitoshizuku-brew-timer';

/**
 * 画面スリープ抑止コントローラの抽象インターフェース
 * テスト時やサポート外環境での差し替えを可能にする
 */
export interface KeepAwakeController {
  activate(tag: string): Promise<void>;
  deactivate(tag: string): Promise<void> | void;
}

/**
 * expo-keep-awake を用いたデフォルト実装
 */
export const expoKeepAwakeController: KeepAwakeController = {
  async activate(tag: string): Promise<void> {
    try {
      await activateKeepAwakeAsync(tag);
    } catch {
      // Web非対応ブラウザやヘッドレス環境では例外を握りつぶして継続
    }
  },
  async deactivate(tag: string): Promise<void> {
    try {
      await deactivateKeepAwake(tag);
    } catch {
      // 未アクティブ状態での解除エラーを無視
    }
  },
};

/**
 * 抽出タイマー稼働中（`isActive === true`）のみ画面スリープを防止するフック
 * 一時停止・抽出完了・リセット・画面アンマウント時に自動解除する (MOBILE_SPEC.md §3)
 */
export function useKeepBrewAwake(
  isActive: boolean,
  controller: KeepAwakeController = expoKeepAwakeController,
  tag: string = BREW_KEEP_AWAKE_TAG,
): void {
  useEffect(() => {
    if (!isActive) {
      return;
    }

    void controller.activate(tag);

    return () => {
      void controller.deactivate(tag);
    };
  }, [isActive, controller, tag]);
}
